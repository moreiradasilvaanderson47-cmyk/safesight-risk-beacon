export const EXTERNAL_ALERTS_URL = "https://wdtfiuwinpeuumjqgamz.supabase.co";
export const EXTERNAL_ALERTS_KEY = "sb_publishable_V6s1SttGn02jAUYrCGS4ZA_o0DmyVIp";

export type ExternalAlert = {
  id: string;
  alerta: string | null;
  prioridade: string | null;
  status: string | null;
  camera_id: string | null;
  criado_em: string | null;
  evidencia_local?: string | null;
  foto_url?: string | null;
  image_url?: string | null;
  evidencia_url?: string | null;
  imagem_url?: string | null;
};

export function getAlertEvidenceUrl(value: string | null | undefined): string | null {
  if (!value?.startsWith("http")) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? value : null;
  } catch {
    return null;
  }
}

function normalize(value: string | null) {
  return (value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

export function summarizeExternalAlerts(alerts: ExternalAlert[]) {
  const resolved = alerts.filter((alert) => ["resolvido", "resolvida"].includes(normalize(alert.status)));
  const pending = alerts.filter((alert) => !["resolvido", "resolvida"].includes(normalize(alert.status)));
  const critical = pending.filter((alert) => ["alta", "alto", "critica", "critico"].includes(normalize(alert.prioridade)));
  return { total: alerts.length, resolved: resolved.length, pending, critical: critical.length };
}

export async function readExternalAlerts(): Promise<ExternalAlert[]> {
  const rows: ExternalAlert[] = [];
  const pageSize = 500;
  for (let offset = 0; ; offset += pageSize) {
    const url = new URL(`${EXTERNAL_ALERTS_URL}/rest/v1/alertas`);
    url.searchParams.set("select", "*");
    url.searchParams.set("order", "criado_em.desc.nullslast,id.desc");
    url.searchParams.set("offset", String(offset));
    url.searchParams.set("limit", String(pageSize));
    const response = await fetch(url, { headers: { apikey: EXTERNAL_ALERTS_KEY }, cache: "no-store" });
    if (!response.ok) throw new Error("Não foi possível carregar os alertas externos. Verifique as permissões de leitura do projeto.");
    const page: ExternalAlert[] = await response.json();
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}