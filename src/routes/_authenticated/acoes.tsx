import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/CrudPage";

export const Route = createFileRoute("/_authenticated/acoes")({
  head: () => ({
    meta: [
      { title: "Ações corretivas e preventivas | Safety Vision" },
      { name: "description", content: "Plano de ações corretivas e preventivas de segurança." },
      { property: "og:title", content: "Ações corretivas e preventivas | Safety Vision" },
      { property: "og:description", content: "Acompanhe responsáveis, prazos e status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <CrudPage
      title="Ações corretivas e preventivas"
      subtitle="Planos de ação com responsável e prazo"
      collection="acoes"
      itemLabel="ação"
      fields={[
        { name: "titulo", label: "Ação", required: true },
        { name: "tipo", label: "Tipo", type: "select", options: ["Corretiva", "Preventiva"], required: true, filter: true },
        { name: "setor", label: "Setor" },
        { name: "responsavel", label: "Responsável", required: true },
        { name: "prazo", label: "Prazo", type: "date", required: true },
        { name: "status", label: "Status", type: "select", options: ["Aberta", "Em andamento", "Concluída"], required: true, filter: true },
        { name: "descricao", label: "Detalhes", type: "textarea", hideInTable: true },
      ]}
    />
  ),
});
