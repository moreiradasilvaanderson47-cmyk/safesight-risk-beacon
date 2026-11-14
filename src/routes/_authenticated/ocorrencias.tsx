import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/CrudPage";
import { CATEGORIAS } from "@/lib/options";
import { ExternalAlertHistory } from "@/components/ExternalAlertHistory";
import { externalAlertsQuery } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/ocorrencias")({
  loader: ({ context }) => context.queryClient.ensureQueryData(externalAlertsQuery),
  head: () => ({
    meta: [
      { title: "Histórico de ocorrências | Safety Vision" },
      { name: "description", content: "Histórico de ocorrências e incidentes de segurança." },
      { property: "og:title", content: "Histórico de ocorrências | Safety Vision" },
      { property: "og:description", content: "Consulte e registre ocorrências." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <><CrudPage
      title="Histórico de ocorrências"
      subtitle="Incidentes e quase-acidentes registrados"
      collection="ocorrencias"
      itemLabel="ocorrência"
      fields={[
        { name: "titulo", label: "Título", required: true },
        { name: "categoria", label: "Categoria", type: "select", options: CATEGORIAS, required: true, filter: true },
        { name: "setor", label: "Setor", required: true },
        { name: "data", label: "Data e hora", type: "datetime-local", required: true },
        { name: "gravidade", label: "Gravidade", type: "select", options: ["Baixa", "Média", "Alta", "Crítica"], required: true, filter: true },
        { name: "status", label: "Status", type: "select", options: ["Aberta", "Em tratamento", "Resolvida"], required: true, filter: true },
        { name: "descricao", label: "Descrição", type: "textarea", hideInTable: true },
      ]}
    /><ExternalAlertHistory /></>
  ),
});
