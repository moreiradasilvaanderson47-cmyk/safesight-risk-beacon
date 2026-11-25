import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createClient } from "@supabase/supabase-js";
import { AlertTriangle, Bell, CheckCircle2, ListChecks, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/CrudPage";
import { Button } from "@/components/ui/button";
import { externalAlertsQuery as alertsQuery, listAlertProfiles } from "@/lib/store";
import { AlertEvidence } from "@/components/AlertEvidence";
import { HelpDialog } from "@/components/HelpDialog";
import { AlertEmployeeCard } from "@/components/AlertEmployee";
import { supabase } from "@/integrations/supabase/client";
import { EXTERNAL_ALERTS_KEY, EXTERNAL_ALERTS_URL, summarizeExternalAlerts } from "@/lib/external-alerts";

export const Route = createFileRoute("/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(alertsQuery),
  head: () => ({ meta: [
    { title: "Dashboard público | Safety Vision" },
    { name: "description", content: "Indicadores e alertas recentes de segurança do trabalho do Safety Vision." },
    { property: "og:title", content: "Dashboard público | Safety Vision" },
    { property: "og:description", content: "Indicadores e alertas recentes de segurança do trabalho." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});

function Dashboard() {
  const { data, isFetching, refetch } = useSuspenseQuery(alertsQuery);
  const queryClient = useQueryClient();
  const [live, setLive] = useState(false);
  useEffect(() => {
    const client = createClient(EXTERNAL_ALERTS_URL, EXTERNAL_ALERTS_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const channel = client.channel(`dashboard-alertas-${crypto.randomUUID()}`)
      .on("system", {}, (payload) => {
        if (payload.extension === "postgres_changes") setLive(payload.status === "ok");
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "alertas" }, () => {
        void queryClient.invalidateQueries({ queryKey: alertsQuery.queryKey });
      })
      .subscribe((status) => { if (status !== "SUBSCRIBED") setLive(false); });
    return () => { void client.removeChannel(channel); };
  }, [queryClient]);

  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { void supabase.auth.getSession().then(({ data: s }) => setSignedIn(!!s.session)); }, []);
  const summary = summarizeExternalAlerts(data.alerts);
  const recent = summary.pending.slice(0, 5);
  const { data: profiles = {} } = useQuery({
    queryKey: ["alert-profiles", recent.map((a) => a.id)],
    queryFn: () => listAlertProfiles(recent.map((a) => a.id)),
    enabled: signedIn && recent.length > 0,
  });
  const cards = [
    { label: "Riscos alta/crítica", value: summary.critical, icon: AlertTriangle, tone: "text-alert" },
    { label: "Alertas pendentes", value: summary.pending.length, icon: Bell, tone: "text-alert" },
    { label: "Alertas resolvidos", value: summary.resolved, icon: CheckCircle2, tone: "text-success" },
    { label: "Total de alertas", value: summary.total, icon: ListChecks, tone: "text-primary" },
  ];
  return <AppShell publicView>
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold">Dashboard</h1><p className="text-sm text-muted-foreground">Visão geral da segurança do trabalho</p></div>
        <div className="flex gap-2"><HelpDialog /><Button variant="outline" size="icon" aria-label="Atualizar alertas" title="Atualizar alertas" disabled={isFetching} onClick={() => void refetch()}><RefreshCw className={isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} /></Button></div>
      </div>
      <p className="text-xs text-muted-foreground" role="status">{live ? "Conexão de atualizações estabelecida" : "Atualização periódica a cada 30 segundos"}</p>
      {data.error && <p role="alert" className="border border-border p-4 text-sm text-destructive">{data.error}</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, tone }) => <div key={label} className="rounded-lg border border-border bg-card p-4">
          <Icon className={`h-5 w-5 ${tone}`} /><p className="mt-3 font-display text-3xl font-bold">{data.error ? "—" : value}</p><p className="text-xs text-muted-foreground">{label}</p>
        </div>)}
      </div>
      <section className="border-t border-border pt-5">
        <h2 className="mb-3 font-semibold">Alertas pendentes recentes</h2>
        {!data.error && (summary.pending.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Nenhum alerta pendente registrado.</p> : <ul className="divide-y divide-border">
          {recent.map((alert) => <li key={alert.id} className="flex items-start justify-between gap-3 py-3 text-sm">
            <div className="min-w-0 flex-1"><p className="break-words">{alert.alerta || "Alerta sem descrição"}</p><p className="mt-1 text-xs text-muted-foreground">{alert.criado_em && !Number.isNaN(Date.parse(alert.criado_em)) ? new Date(alert.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "Horário não informado"}</p><AlertEvidence evidence={alert.foto_url || alert.image_url || alert.evidencia_url || alert.imagem_url || alert.evidencia_local} description={alert.alerta || "Alerta sem descrição"} /><AlertEmployeeCard alertId={alert.id} profile={profiles[alert.id]} signedIn={signedIn} /></div>
            <div className="shrink-0"><Badge value={alert.prioridade || "Não informada"} /></div>
          </li>)}
        </ul>)}
      </section>
    </div>
  </AppShell>;
}