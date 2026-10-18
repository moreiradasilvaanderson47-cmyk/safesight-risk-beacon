import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Bell, BrainCircuit, CheckCircle2, ClipboardCheck } from "lucide-react";
import { useCollection } from "@/lib/store";
import { DbNotice } from "@/components/DbNotice";
import { Badge } from "@/components/CrudPage";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard | Safety Vision" },
      { name: "description", content: "Indicadores de riscos, alertas pendentes e ocorrências resolvidas." },
      { property: "og:title", content: "Dashboard | Safety Vision" },
      { property: "og:description", content: "Painel de prevenção de acidentes do trabalho." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const alertas = useCollection("alertas");
  const ocorrencias = useCollection("ocorrencias");
  const acoes = useCollection("acoes");
  const pendentes = alertas.filter((a) => a["status"] !== "Resolvido");
  const criticos = pendentes.filter((a) => a["prioridade"] === "Crítica" || a["prioridade"] === "Alta");
  const resolvidas = ocorrencias.filter((o) => o["status"] === "Resolvida");
  const cards = [
    { label: "Riscos alta/crítica", value: criticos.length, icon: AlertTriangle, tone: "text-alert" },
    { label: "Alertas pendentes", value: pendentes.length, icon: Bell, tone: "text-alert" },
    { label: "Ocorrências resolvidas", value: resolvidas.length, icon: CheckCircle2, tone: "text-success" },
    { label: "Ações em aberto", value: acoes.filter((a) => a["status"] !== "Concluída").length, icon: ClipboardCheck, tone: "text-primary" },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral da segurança do trabalho</p>
      </div>
      <DbNotice />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-lg border border-border bg-card p-4">
            <Icon className={`h-5 w-5 ${tone}`} />
            <p className="mt-3 font-display text-3xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-lg border border-border bg-card p-4 lg:col-span-2">
          <div className="mb-3 flex justify-between">
            <h2 className="font-semibold">Alertas pendentes recentes</h2>
            <Link to="/alertas" className="text-sm text-primary hover:underline">Ver todos</Link>
          </div>
          {pendentes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Nenhum alerta registrado.</p>
          ) : (
            <ul className="divide-y divide-border">
              {pendentes.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span>{a["categoria"]} — {a["setor"]}</span>
                  <Badge value={a["prioridade"] ?? ""} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-lg border border-border bg-card p-4">
          <BrainCircuit className="h-5 w-5 text-muted-foreground" />
          <h2 className="mt-2 font-semibold">Análise por IA</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Recurso futuro. A análise automática de imagens das câmeras ainda não está ativa e nenhum
            risco é detectado automaticamente nesta versão.
          </p>
        </section>
      </div>
    </div>
  );
}
