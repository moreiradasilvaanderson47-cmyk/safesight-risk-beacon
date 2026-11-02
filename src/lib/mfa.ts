import { supabase } from "@/integrations/supabase/client";

/** Janela (segundos) em que uma verificação conta como recente — igual à do banco (recent_mfa). */
export const STEP_UP_WINDOW_SECONDS = 300;

export async function isAdministrator(userId: string) {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return (data ?? []).some((r) => r.role === "administrador");
}

export async function getVerifiedTotp() {
  const { data } = await supabase.auth.mfa.listFactors();
  return data?.totp.find((f) => f.status === "verified") ?? null;
}

export async function verifyTotp(code: string) {
  const factor = await getVerifiedTotp();
  if (!factor) throw new Error("Nenhum autenticador configurado.");
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.trim() });
  if (error) throw error;
}

type Listener = (resolve: (ok: boolean) => void) => void;
let listener: Listener | null = null;
export function registerStepUp(l: Listener | null) { listener = l; }

/** Pede o código do autenticador antes de uma ação sensível. Contas sem 2FA seguem direto (o banco decide). */
export async function confirmSensitiveAction(): Promise<boolean> {
  if (!(await getVerifiedTotp())) return true;
  return new Promise((resolve) => (listener ? listener(resolve) : resolve(false)));
}
