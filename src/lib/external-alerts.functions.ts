import { createServerFn } from "@tanstack/react-start";
import { readExternalAlerts } from "@/lib/external-alerts";

export const getExternalAlerts = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return { alerts: await readExternalAlerts(), error: null };
  } catch {
    return { alerts: [], error: "Não foi possível carregar os alertas externos. Verifique a conexão e as permissões de leitura." };
  }
});