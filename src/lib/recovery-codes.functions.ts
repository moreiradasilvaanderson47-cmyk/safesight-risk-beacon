import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { RECOVERY_CODE_COUNT, generateRecoveryCode, hashRecoveryCode } from "./recovery-codes";

/** Gera novos códigos (invalida os antigos). Exige sessão com 2FA (aal2). Com onlyIfNone, só gera se não houver códigos válidos. */
export const issueRecoveryCodes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { onlyIfNone?: boolean }) => z.object({ onlyIfNone: z.boolean().optional() }).parse(d))
  .handler(async ({ context, data }) => {
    if ((context.claims as { aal?: string }).aal !== "aal2") throw new Error("Verificação em duas etapas necessária.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.onlyIfNone) {
      const { count } = await supabaseAdmin.from("mfa_recovery_codes").select("id", { count: "exact", head: true })
        .eq("user_id", context.userId).is("used_at", null);
      if ((count ?? 0) > 0) return { codes: null as string[] | null };
    }
    const codes = Array.from({ length: RECOVERY_CODE_COUNT }, generateRecoveryCode);
    const rows = await Promise.all(codes.map(async (c) => ({ user_id: context.userId, code_hash: await hashRecoveryCode(context.userId, c) })));
    await supabaseAdmin.from("mfa_recovery_codes").delete().eq("user_id", context.userId);
    const { error } = await supabaseAdmin.from("mfa_recovery_codes").insert(rows);
    if (error) throw new Error("Não foi possível gerar os códigos.");
    return { codes };
  });

/** Usa um código de recuperação: consome-o e remove o autenticador para que o usuário configure um novo. */
export const redeemRecoveryCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { code: string }) => z.object({ code: z.string().min(8).max(20) }).parse(d))
  .handler(async ({ context, data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hash = await hashRecoveryCode(context.userId, data.code);
    const { data: used } = await supabaseAdmin.from("mfa_recovery_codes").update({ used_at: new Date().toISOString() })
      .eq("user_id", context.userId).eq("code_hash", hash).is("used_at", null).select("id");
    if (!used?.length) return { ok: false };
    const { data: factors } = await supabaseAdmin.auth.admin.mfa.listFactors({ userId: context.userId });
    for (const f of factors?.factors ?? []) await supabaseAdmin.auth.admin.mfa.deleteFactor({ id: f.id, userId: context.userId });
    await supabaseAdmin.from("mfa_recovery_codes").delete().eq("user_id", context.userId).not("used_at", "is", null);
    return { ok: true };
  });
