import { describe, expect, it } from "vitest";
import { getAlertEvidenceUrl, summarizeExternalAlerts, type ExternalAlert } from "@/lib/external-alerts";

const alert = (id: string, status: string, prioridade: string): ExternalAlert => ({ id, status, prioridade, alerta: "Registro de teste", camera_id: null, criado_em: null });

describe("External dashboard alert counters", () => {
  it("shows actual evidence URLs starting with http", () => {
    expect(getAlertEvidenceUrl("https://camera.example/captura.jpg")).toBe("https://camera.example/captura.jpg");
    expect(getAlertEvidenceUrl("http://camera.example/captura.jpg")).toBe("http://camera.example/captura.jpg");
  });
  it("does not display local paths, missing evidence or non-HTTP protocols", () => {
    for (const value of [null, undefined, "", "/capturas/foto.jpg", "C:\\capturas\\foto.jpg", "javascript:alert(1)", "httpx://camera.example/foto.jpg", "http-invalid"]) {
      expect(getAlertEvidenceUrl(value)).toBeNull();
    }
  });
  it("counts pending and high/critical risks using only external alert rows", () => {
    const result = summarizeExternalAlerts([alert("1", "Pendente", "Alta"), alert("2", "Em análise", "Crítica"), alert("3", "Resolvido", "Alta"), alert("4", "Pendente", "Baixa")]);
    expect(result.total).toBe(4);
    expect(result.pending.map((row) => row.id)).toEqual(["1", "2", "4"]);
    expect(result.critical).toBe(2);
    expect(result.resolved).toBe(1);
  });
  it("does not count resolved alerts as pending regardless of case or accents", () => {
    const result = summarizeExternalAlerts([alert("1", " RESOLVIDA ", "CRITICA")]);
    expect(result.resolved).toBe(1);
    expect(result.pending.length).toBe(0);
    expect(result.critical).toBe(0);
  });
});