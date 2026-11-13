import { createFileRoute, redirect } from "@tanstack/react-router";
import { getAdministrationAccess } from "@/lib/permissions.functions";
import { CrudPage } from "@/components/CrudPage";
import { PERFIS } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/usuarios")({
  beforeLoad: async () => {
    if (!(await getAdministrationAccess())) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Usuários | Safety Vision" },
      { name: "description", content: "Gerenciamento de usuários com perfis Administrador, Safety e Supervisor." },
      { property: "og:title", content: "Usuários | Safety Vision" },
      { property: "og:description", content: "Gerencie usuários e perfis de acesso." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <CrudPage
      title="Gerenciamento de usuários"
      subtitle="Perfis: Administrador, Safety e Supervisor"
      collection="usuarios"
      itemLabel="usuário"
      fields={[
        { name: "nome", label: "Nome", required: true },
        { name: "email", label: "E-mail", type: "email", required: true },
        { name: "perfil", label: "Perfil", type: "select", options: PERFIS, required: true, filter: true },
        { name: "status", label: "Status", type: "select", options: ["Ativo", "Inativo"], required: true, filter: true },
      ]}
    />
  ),
});
