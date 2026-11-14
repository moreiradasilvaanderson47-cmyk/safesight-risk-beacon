import { useSuspenseQuery } from "@tanstack/react-query";
import { externalAlertsQuery } from "@/lib/store";
import { Badge } from "@/components/CrudPage";
import { AlertEvidence } from "@/components/AlertEvidence";

export function ExternalAlertHistory() {
  const { data } = useSuspenseQuery(externalAlertsQuery);
  return <section className="mt-6 border-t border-border pt-5">
    <h2 className="mb-3 font-display text-lg font-semibold">Registros das câmeras</h2>
    {data.error ? <p role="alert" className="text-sm text-destructive">{data.error}</p> : data.alerts.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum alerta registrado pelas câmeras.</p> : <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {data.alerts.map((alert) => <li key={alert.id} className="min-w-0 rounded-lg border border-border bg-card p-4">
        <p className="break-words text-sm font-medium">{alert.alerta || "Alerta sem descrição"}</p>
        <p className="mt-1 text-xs text-muted-foreground">{alert.criado_em && !Number.isNaN(Date.parse(alert.criado_em)) ? new Date(alert.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "Horário não informado"}</p>
        <div className="mt-2 flex flex-wrap gap-2"><Badge value={alert.prioridade || "Prioridade não informada"} /><Badge value={alert.status || "Status não informado"} /></div>
        <AlertEvidence evidence={alert.evidencia_local} description={alert.alerta || "Alerta sem descrição"} />
      </li>)}
    </ul>}
  </section>;
}