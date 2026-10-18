-- Colunas de texto usadas pelas telas (FKs continuam para uso futuro)
ALTER TABLE public.alertas ADD COLUMN IF NOT EXISTS setor text;
ALTER TABLE public.ocorrencias ADD COLUMN IF NOT EXISTS setor text;
ALTER TABLE public.acoes ADD COLUMN IF NOT EXISTS setor text;
ALTER TABLE public.acoes ADD COLUMN IF NOT EXISTS responsavel text;
ALTER TABLE public.cameras ADD COLUMN IF NOT EXISTS setor text;
ALTER TABLE public.setores ADD COLUMN IF NOT EXISTS supervisor_nome text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS telefone text;

-- Cadastro de supervisores (pessoas, não necessariamente usuários do sistema)
CREATE TABLE IF NOT EXISTS public.supervisores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  email text,
  telefone text,
  setor text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.supervisores TO authenticated;
GRANT ALL ON public.supervisores TO service_role;
ALTER TABLE public.supervisores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin e Safety gerenciam" ON public.supervisores FOR ALL TO authenticated USING (can_manage(auth.uid())) WITH CHECK (can_manage(auth.uid()));
CREATE POLICY "Usuários com perfil podem ver" ON public.supervisores FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM user_roles WHERE user_roles.user_id = auth.uid()));