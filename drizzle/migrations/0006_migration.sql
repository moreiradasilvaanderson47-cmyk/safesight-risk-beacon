CREATE OR REPLACE FUNCTION public.recent_mfa(_window_seconds integer DEFAULT 300)
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
  SELECT coalesce(auth.jwt()->>'aal','') = 'aal2' AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) a
    WHERE a->>'method' = 'totp' AND (a->>'timestamp')::bigint >= extract(epoch from now())::bigint - _window_seconds)
$$;

CREATE OR REPLACE FUNCTION public.update_managed_user(_id uuid, _nome text, _status text, _role app_role)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$ BEGIN
IF NOT public.has_role(auth.uid(), 'administrador') THEN RAISE EXCEPTION 'Acesso restrito a Administradores' USING ERRCODE='42501'; END IF;
IF NOT public.recent_mfa(300) THEN RAISE EXCEPTION 'Nova verificação em duas etapas necessária' USING ERRCODE='42501'; END IF;
IF _id=auth.uid() AND _role <> 'administrador' THEN RAISE EXCEPTION 'Não remova seu próprio acesso de Administrador'; END IF;
IF _status NOT IN ('Ativo','Inativo') OR length(_nome)>100 OR length(trim(_nome))=0 THEN RAISE EXCEPTION 'Dados inválidos'; END IF;
PERFORM 1 FROM public.profiles WHERE id=_id FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Usuário não encontrado'; END IF;
UPDATE public.profiles SET nome=trim(_nome), status=_status WHERE id=_id;
DELETE FROM public.user_roles WHERE user_id=_id; INSERT INTO public.user_roles(user_id,role) VALUES(_id,_role); END; $function$;

DO $$ DECLARE t text; BEGIN
FOREACH t IN ARRAY ARRAY['setores','supervisores','cameras','alertas','ocorrencias','acoes'] LOOP
  EXECUTE format('CREATE POLICY "Administrador exige 2FA para inserir" ON public.%I AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT public.has_role(auth.uid(),''administrador'') OR coalesce(auth.jwt()->>''aal'','''')=''aal2'')', t);
  EXECUTE format('CREATE POLICY "Administrador exige 2FA para editar" ON public.%I AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT public.has_role(auth.uid(),''administrador'') OR coalesce(auth.jwt()->>''aal'','''')=''aal2'')', t);
  EXECUTE format('CREATE POLICY "Administrador exige nova verificação para excluir" ON public.%I AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT public.has_role(auth.uid(),''administrador'') OR public.recent_mfa(300))', t);
END LOOP; END $$;