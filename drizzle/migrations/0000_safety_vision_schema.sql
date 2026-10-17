CREATE TYPE public.app_role AS ENUM ('administrador', 'safety', 'supervisor');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Ativo',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.can_manage(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('administrador','safety'))
$$;

CREATE POLICY "Ver perfis" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Editar próprio perfil" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Admin gerencia perfis" ON public.profiles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'administrador')) WITH CHECK (public.has_role(auth.uid(), 'administrador'));

CREATE POLICY "Ver próprios papéis" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'administrador'));
CREATE POLICY "Admin gerencia papéis" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'administrador')) WITH CHECK (public.has_role(auth.uid(), 'administrador'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', ''), COALESCE(NEW.email, ''));
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.setores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  local text,
  supervisor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'Ativo',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.cameras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  setor_id uuid REFERENCES public.setores(id) ON DELETE SET NULL,
  url text,
  modelo text,
  status text NOT NULL DEFAULT 'Ativa',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.alertas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria text NOT NULL,
  setor_id uuid REFERENCES public.setores(id) ON DELETE SET NULL,
  camera_id uuid REFERENCES public.cameras(id) ON DELETE SET NULL,
  horario timestamptz NOT NULL DEFAULT now(),
  prioridade text NOT NULL DEFAULT 'Média',
  status text NOT NULL DEFAULT 'Pendente',
  descricao text,
  origem text NOT NULL DEFAULT 'manual',
  imagem_url text,
  criado_por uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.ocorrencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  categoria text NOT NULL,
  setor_id uuid REFERENCES public.setores(id) ON DELETE SET NULL,
  alerta_id uuid REFERENCES public.alertas(id) ON DELETE SET NULL,
  data timestamptz NOT NULL DEFAULT now(),
  gravidade text NOT NULL DEFAULT 'Média',
  status text NOT NULL DEFAULT 'Aberta',
  descricao text,
  criado_por uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.acoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  tipo text NOT NULL DEFAULT 'Corretiva',
  setor_id uuid REFERENCES public.setores(id) ON DELETE SET NULL,
  ocorrencia_id uuid REFERENCES public.ocorrencias(id) ON DELETE SET NULL,
  responsavel_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  prazo date,
  status text NOT NULL DEFAULT 'Aberta',
  descricao text,
  created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['setores','cameras','alertas','ocorrencias','acoes'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Usuários com perfil podem ver" ON public.%I FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid()))', t);
    EXECUTE format('CREATE POLICY "Admin e Safety gerenciam" ON public.%I FOR ALL TO authenticated USING (public.can_manage(auth.uid())) WITH CHECK (public.can_manage(auth.uid()))', t);
  END LOOP;
END $$;

-- Supervisores podem registrar alertas/ocorrências e atualizar status de ações
CREATE POLICY "Supervisor registra alertas" ON public.alertas FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'supervisor'));
CREATE POLICY "Supervisor registra ocorrências" ON public.ocorrencias FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'supervisor'));
CREATE POLICY "Responsável atualiza ação" ON public.acoes FOR UPDATE TO authenticated
  USING (responsavel_id = auth.uid());