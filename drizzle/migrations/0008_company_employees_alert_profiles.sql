CREATE TABLE public.company_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  company_name text NOT NULL DEFAULT 'Frigo Sol' CHECK (char_length(btrim(company_name)) BETWEEN 1 AND 80),
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.company_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.company_settings TO authenticated;
GRANT ALL ON public.company_settings TO service_role;
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Nome da empresa é público" ON public.company_settings FOR SELECT TO anon, authenticated USING (id = true);
CREATE POLICY "Administrador cadastra empresa com 2FA" ON public.company_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'administrador') AND COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador edita empresa com 2FA" ON public.company_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'administrador') AND COALESCE(auth.jwt() ->> 'aal', '') = 'aal2') WITH CHECK (public.has_role(auth.uid(), 'administrador') AND COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');

CREATE TABLE public.funcionarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE CHECK (char_length(btrim(codigo)) BETWEEN 1 AND 40),
  nome_completo text NOT NULL CHECK (char_length(btrim(nome_completo)) BETWEEN 2 AND 160),
  setor text,
  foto_path text,
  status text NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Inativo')),
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.funcionarios TO authenticated;
GRANT ALL ON public.funcionarios TO service_role;
ALTER TABLE public.funcionarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários com perfil veem funcionários" ON public.funcionarios FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Admin e Safety gerenciam funcionários" ON public.funcionarios FOR ALL TO authenticated USING (public.can_manage(auth.uid())) WITH CHECK (public.can_manage(auth.uid()));
CREATE POLICY "Administrador exige 2FA para inserir funcionário" ON public.funcionarios AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador exige 2FA para editar funcionário" ON public.funcionarios AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador exige nova verificação para excluir funcionário" ON public.funcionarios AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT public.has_role(auth.uid(), 'administrador') OR public.recent_mfa(300));

CREATE TABLE public.alerta_funcionarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alerta_externo_id text NOT NULL UNIQUE,
  funcionario_id uuid NOT NULL REFERENCES public.funcionarios(id) ON DELETE CASCADE,
  area_risco text NOT NULL CHECK (char_length(btrim(area_risco)) BETWEEN 1 AND 160),
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alerta_funcionarios TO authenticated;
GRANT ALL ON public.alerta_funcionarios TO service_role;
ALTER TABLE public.alerta_funcionarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários com perfil veem vínculos de alertas" ON public.alerta_funcionarios FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Admin e Safety gerenciam vínculos de alertas" ON public.alerta_funcionarios FOR ALL TO authenticated USING (public.can_manage(auth.uid())) WITH CHECK (public.can_manage(auth.uid()));
CREATE POLICY "Administrador exige 2FA para inserir vínculo" ON public.alerta_funcionarios AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador exige 2FA para editar vínculo" ON public.alerta_funcionarios AS RESTRICTIVE FOR UPDATE TO authenticated USING (NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador exige nova verificação para excluir vínculo" ON public.alerta_funcionarios AS RESTRICTIVE FOR DELETE TO authenticated USING (NOT public.has_role(auth.uid(), 'administrador') OR public.recent_mfa(300));

CREATE POLICY "Usuários com perfil veem fotos de funcionários" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'funcionarios-fotos' AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()));
CREATE POLICY "Admin e Safety enviam fotos de funcionários" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'funcionarios-fotos' AND public.can_manage(auth.uid()));
CREATE POLICY "Admin e Safety atualizam fotos de funcionários" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'funcionarios-fotos' AND public.can_manage(auth.uid())) WITH CHECK (bucket_id = 'funcionarios-fotos' AND public.can_manage(auth.uid()));
CREATE POLICY "Admin e Safety excluem fotos de funcionários" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'funcionarios-fotos' AND public.can_manage(auth.uid()));
CREATE POLICY "Administrador exige 2FA para enviar foto" ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (bucket_id <> 'funcionarios-fotos' OR NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador exige 2FA para atualizar foto" ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated USING (bucket_id <> 'funcionarios-fotos' OR NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2') WITH CHECK (bucket_id <> 'funcionarios-fotos' OR NOT public.has_role(auth.uid(), 'administrador') OR COALESCE(auth.jwt() ->> 'aal', '') = 'aal2');
CREATE POLICY "Administrador exige nova verificação para excluir foto" ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated USING (bucket_id <> 'funcionarios-fotos' OR NOT public.has_role(auth.uid(), 'administrador') OR public.recent_mfa(300));