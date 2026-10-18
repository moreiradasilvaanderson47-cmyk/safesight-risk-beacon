import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/CrudPage";
import { PERFIS } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/usuarios")({
  head: () => ({
    meta: [
      { title: "Usuários | Safety Vision" },
      { name: "description", content: "Gerenciamento de usuários com perfis Administrador, Safety e Supervisor." },
      { property: "og:title", content: "Usuários | Safety Vision" },
      { property: "og:description", content: "Gerencie usuários e perfis de acesso." },
    ],
  }),
  component: () => (
    <CrudPage
      title="Gerenciamento de usuários"
      subtitle="Perfis: Administrador, Safety e Supervisor (login ainda não ativo)"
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
