import { createFileRoute } from "@tanstack/react-router";
import { CrudPage } from "@/components/CrudPage";

export const Route = createFileRoute("/_authenticated/cameras")({
  head: () => ({
    meta: [
      { title: "Câmeras de segurança | Safety Vision" },
      { name: "description", content: "Cadastro das câmeras de segurança por setor." },
      { property: "og:title", content: "Câmeras de segurança | Safety Vision" },
      { property: "og:description", content: "Cadastre câmeras para futura análise por IA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <CrudPage
      title="Câmeras de segurança"
      subtitle="Cadastro de câmeras (sem transmissão ou análise ativa nesta versão)"
      collection="cameras"
      itemLabel="câmera"
      fields={[
        { name: "nome", label: "Identificação", required: true },
        { name: "setor", label: "Setor", required: true },
        { name: "url", label: "Endereço do fluxo (RTSP/URL)", hideInTable: true },
        { name: "modelo", label: "Modelo" },
        { name: "status", label: "Status", type: "select", options: ["Ativa", "Inativa", "Manutenção"], required: true, filter: true },
      ]}
    />
  ),
});
