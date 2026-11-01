import { createServerFn } from "@tanstack/react-start";
import { adminSetupSchema, validAdminSetup } from "./admin-setup";

// Public only for the one-time setup; authorization uses the private setup code.
export const createInitialAdministrator = createServerFn({ method: "POST" })
  .inputValidator(adminSetupSchema)
  .handler(async ({ data }) => {
    const allowed = await validAdminSetup(data.email, data.setupCode,
      process.env["SAFETY_ADMIN_EMAIL"] ?? "", process.env["SAFETY_ADMIN_SETUP_CODE"] ?? "");
    if (!allowed) return { ok: false, message: "E-mail ou código de configuração inválido." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: claim, error: claimError } = await supabaseAdmin.rpc("reserve_admin_setup");
    if (claimError) return { ok: false, message: "Configuração inicial indisponível. Tente novamente mais tarde." };
    if (!claim) return { ok: false, message: "A configuração inicial já foi utilizada. Entre com sua conta existente." };
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email, password: data.password, email_confirm: true,
      user_metadata: { nome: data.nome }, app_metadata: { safety_setup_claim: claim },
    });
    if (error) {
      // Release only this unsuccessful reservation; never delete a claimed setup.
      await supabaseAdmin.from("admin_setup").delete().eq("claim_token", claim).is("user_id", null);
      return { ok: false, message: error.code === "email_exists" ? "Este e-mail já possui uma conta. Entre com sua senha." : "Não foi possível criar a conta. Confira os dados e a segurança da senha." };
    }
    if (!created.user) return { ok: false, message: "Não foi possível concluir o cadastro." };
    const { data: completed, error: completionError } = await supabaseAdmin.rpc("complete_admin_setup", { _claim: claim, _user_id: created.user.id });
    if (completionError || !completed) {
      await supabaseAdmin.auth.admin.deleteUser(created.user.id);
      await supabaseAdmin.from("admin_setup").delete().eq("claim_token", claim).is("user_id", null);
      return { ok: false, message: "Não foi possível liberar o acesso de Administrador. Tente novamente." };
    }
    return { ok: true, message: "Conta de Administrador criada." };
  });