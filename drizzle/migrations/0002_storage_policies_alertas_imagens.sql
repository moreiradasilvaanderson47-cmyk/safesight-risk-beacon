-- Bucket privado de imagens de alertas: leitura para usuários com perfil, escrita para quem pode gerenciar ou supervisor
CREATE POLICY "Usuários com perfil veem imagens de alertas"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'alertas-imagens' AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_roles.user_id = auth.uid()));

CREATE POLICY "Admin, Safety e Supervisor enviam imagens de alertas"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'alertas-imagens' AND (public.can_manage(auth.uid()) OR public.has_role(auth.uid(), 'supervisor')));

CREATE POLICY "Admin e Safety removem imagens de alertas"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'alertas-imagens' AND public.can_manage(auth.uid()));

CREATE POLICY "Admin e Safety atualizam imagens de alertas"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'alertas-imagens' AND public.can_manage(auth.uid()));