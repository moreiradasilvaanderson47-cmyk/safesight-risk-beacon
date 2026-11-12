import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/CrudPage";

export const Route = createFileRoute("/_authenticated/setores")({
  head: () => ({
    meta: [
      { title: "Setores e supervisores | Safety Vision" },
      { name: "description", content: "Cadastro de setores da empresa e seus supervisores." },
      { property: "og:title", content: "Setores e supervisores | Safety Vision" },
      { property: "og:description", content: "Cadastre setores e supervisores responsáveis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <div className="space-y-12">
      <CrudPage
        title="Setores"
        subtitle="Áreas da empresa monitoradas"
        collection="setores"
        itemLabel="setor"
        fields={[
          { name: "nome", label: "Nome do setor", required: true },
          { name: "local", label: "Localização" },
          { name: "supervisor_nome", label: "Supervisor responsável" },
          { name: "status", label: "Status", type: "select", options: ["Ativo", "Inativo"], required: true, filter: true },
        ]}
      />
      <CrudPage
        title="Supervisores"
        subtitle="Responsáveis por cada setor"
        collection="supervisores"
        itemLabel="supervisor"
        fields={[
          { name: "nome", label: "Nome", required: true },
          { name: "email", label: "E-mail", type: "email", required: true },
          { name: "telefone", label: "Telefone" },
          { name: "setor", label: "Setor" },
        ]}
      />
    </div>
  ),
});
