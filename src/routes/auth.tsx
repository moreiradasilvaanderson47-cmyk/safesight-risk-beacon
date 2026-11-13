import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { createInitialAdministrator } from "@/lib/admin-setup.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar | Safety Vision" },
      { name: "description", content: "Acesso ao Safety Vision com e-mail e senha." },
      { property: "og:title", content: "Entrar | Safety Vision" },
      { property: "og:description", content: "Acesso ao sistema de prevenção de acidentes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

function AuthPage() {
  const navigate = useNavigate();
  const createAdmin = useServerFn(createInitialAdministrator);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);
  const [setupCode, setSetupCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      } else {
        if (setupCode) {
          const result = await createAdmin({ data: { nome, email, password: senha, setupCode } });
          if (!result.ok) { setErrorMessage(result.message); return; }
          setSetupCode("");
          const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
          if (error) { setMode("login"); setErrorMessage("Conta criada. Entre com seu e-mail e senha."); return; }
          toast.success(result.message);
          await navigate({ to: "/dashboard" });
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: { data: { nome }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) {
          setConfirmSent(true);
        } else {
          navigate({ to: "/dashboard" });
        }
      }
    } catch (err) {
      const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
      setErrorMessage(code === "email_not_confirmed" ? "Confirme seu e-mail antes de entrar." : code === "user_already_exists" ? "Este e-mail já está cadastrado. Entre com sua senha." : mode === "login" ? "Não foi possível entrar. Confira seu e-mail e senha." : "Não foi possível criar a conta. Verifique a conexão e a segurança da senha.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <ShieldCheck className="h-10 w-10 text-alert" />
          <h1 className="font-display text-2xl font-bold">Safety Vision</h1>
          <p className="text-sm text-muted-foreground">Prevenção de acidentes do trabalho</p>
        </div>

        {confirmSent ? (
          <div className="rounded-lg border border-border bg-card p-6 text-center text-sm">
            <p className="font-medium">Confirme seu e-mail</p>
            <p className="mt-2 text-muted-foreground">
              Enviamos um link de confirmação para <strong>{email}</strong>. Depois de confirmar,
              volte aqui para entrar.
            </p>
            <Button variant="link"
              onClick={() => {
                setConfirmSent(false);
                setMode("login");
              }}
              className="mt-4 text-sm text-primary hover:underline"
            >
              Voltar para o login
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">
              {mode === "login" ? "Entrar" : "Criar conta"}
            </h2>
            {mode === "signup" && (
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Nome</span>
                <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} required />
              </label>
            )}
            <label className="block space-y-1 text-sm">
              <span className="font-medium">E-mail</span>
              <input
                type="email"
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Senha</span>
              <input
                type="password"
                className={inputCls}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={6}
                required
              />
            </label>
            {mode === "signup" && (
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Código de configuração do Administrador (opcional)</span>
                <input type="password" autoComplete="off" className={inputCls} value={setupCode} onChange={(e) => setSetupCode(e.target.value)} maxLength={512} />
              </label>
            )}
            {errorMessage && <p role="alert" className="text-sm text-destructive">{errorMessage}</p>}
            <Button
              disabled={busy}
              className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
            </Button>
            <Button variant="link"
              type="button"
              onClick={() => { setMode(mode === "login" ? "signup" : "login"); setErrorMessage(""); }}
              className="w-full text-center text-sm text-primary hover:underline"
            >
              {mode === "login" ? "Não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
