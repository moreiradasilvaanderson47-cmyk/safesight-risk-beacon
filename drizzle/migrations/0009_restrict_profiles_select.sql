DROP POLICY IF EXISTS "Ver perfis" ON public.profiles;
CREATE POLICY "Ver próprio perfil" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);