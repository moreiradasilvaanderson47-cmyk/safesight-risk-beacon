import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/CrudPage";
import { CATEGORIAS, PRIORIDADES } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/alertas")({
  head: () => ({
    meta: [
      { title: "Central de alertas | Safety Vision" },
      { name: "description", content: "Alertas de segurança por categoria, setor, prioridade e status." },
      { property: "og:title", content: "Central de alertas | Safety Vision" },
      { property: "og:description", content: "Gerencie alertas de segurança do trabalho." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <CrudPage
      title="Central de alertas"
      subtitle="Registre e acompanhe alertas de risco"
      collection="alertas"
      itemLabel="alerta"
      fields={[
        { name: "categoria", label: "Categoria", type: "select", options: CATEGORIAS, required: true, filter: true },
        { name: "setor", label: "Setor", required: true },
        { name: "horario", label: "Horário", type: "datetime-local", required: true },
        { name: "prioridade", label: "Prioridade", type: "select", options: PRIORIDADES, required: true, filter: true },
        { name: "status", label: "Status", type: "select", options: ["Pendente", "Em análise", "Resolvido"], required: true, filter: true },
        { name: "descricao", label: "Descrição", type: "textarea", hideInTable: true },
      ]}
    />
  ),
});
