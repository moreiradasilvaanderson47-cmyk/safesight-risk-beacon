import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { getVerifiedTotp, verifyTotp } from "@/lib/mfa";
import { issueRecoveryCodes, redeemRecoveryCode } from "@/lib/recovery-codes.functions";

export const Route = createFileRoute("/dois-fatores")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Verificação em duas etapas | Safety Vision" },
      { name: "description", content: "Proteção adicional obrigatória para contas de Administrador." },
      { property: "og:title", content: "Verificação em duas etapas | Safety Vision" },
      { property: "og:description", content: "Configure ou confirme o autenticador da sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TwoFactorPage,
});

type Mode = "loading" | "enroll" | "verify" | "recover" | "codes";

function TwoFactorPage() {
  const navigate = useNavigate();
  const issueCodes = useServerFn(issueRecoveryCodes);
  const redeem = useServerFn(redeemRecoveryCode);
  const [mode, setMode] = useState<Mode>("loading");
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [codes, setCodes] = useState<string[]>([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const start = useCallback(async () => {
    setMode("loading"); setCode(""); setError("");
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { navigate({ to: "/auth" }); return; }
    if (await getVerifiedTotp()) { setMode("verify"); return; }
    const { data: f } = await supabase.auth.mfa.listFactors();
    for (const old of f?.all ?? []) if (old.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: old.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Safety Vision ${Date.now()}` });
    if (error || !data) { setError("Não foi possível iniciar a configuração. Recarregue a página."); setMode("enroll"); return; }
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    setMode("enroll");
  }, [navigate]);

  useEffect(() => { void start(); }, [start]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      if (mode === "codes") { await navigate({ to: "/dashboard" }); return; }
      if (mode === "recover") {
        const { ok } = await redeem({ data: { code } });
        if (!ok) throw new Error();
        await supabase.auth.refreshSession();
        setInfo("Código aceito. Configure um novo autenticador no seu dispositivo.");
        await start();
        return;
      }
      if (mode === "enroll" && enroll) {
        const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enroll.id, code });
        if (error) throw error;
      } else await verifyTotp(code);
      const { codes: fresh } = await issueCodes({ data: { onlyIfNone: true } });
      if (fresh) { setCodes(fresh); setMode("codes"); return; }
      await navigate({ to: "/dashboard" });
    } catch { setError(mode === "recover" ? "Código de recuperação inválido ou já utilizado." : "Código inválido ou expirado. Tente novamente."); }
    finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-card p-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <ShieldCheck className="h-10 w-10 text-alert" />
          <h1 className="font-display text-xl font-bold">{mode === "codes" ? "Códigos de recuperação" : "Verificação em duas etapas"}</h1>
        </div>
        {info && mode !== "codes" && <p className="text-sm text-foreground">{info}</p>}
        {mode === "loading" && <p className="text-center text-sm text-muted-foreground">Carregando...</p>}
        {mode === "enroll" && enroll && (
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Contas de Administrador precisam de um aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy). Escaneie o QR code e digite o código gerado.</p>
            <img src={enroll.qr} alt="QR code do autenticador" className="mx-auto h-44 w-44 rounded bg-background p-2" />
            <p className="break-all text-center text-xs text-muted-foreground">Chave manual: <code>{enroll.secret}</code></p>
          </div>
        )}
        {mode === "verify" && <p className="text-sm text-muted-foreground">Digite o código de 6 dígitos do seu aplicativo autenticador para continuar.</p>}
        {mode === "recover" && <p className="text-sm text-muted-foreground">Perdeu o dispositivo? Digite um dos seus códigos de recuperação. Cada código funciona uma única vez.</p>}
        {mode === "codes" && (
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Guarde estes códigos em local seguro. Cada um permite entrar <strong>uma única vez</strong> se você perder o autenticador. Eles não serão mostrados novamente.</p>
            <ul className="grid grid-cols-2 gap-2 rounded-md bg-muted p-3 text-center font-mono">
              {codes.map((c) => <li key={c}>{c}</li>)}
            </ul>
            <Button type="button" variant="outline" className="w-full" onClick={() => navigator.clipboard.writeText(codes.join("\n"))}>Copiar códigos</Button>
          </div>
        )}
        {mode === "recover" && (
          <input autoFocus required value={code} maxLength={20} placeholder="XXXXX-XXXXX" onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-center font-mono text-lg tracking-widest outline-none focus:ring-2 focus:ring-ring" />
        )}
        {(mode === "enroll" || mode === "verify") && (
          <input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="\d{6}" required value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-center text-lg tracking-widest outline-none focus:ring-2 focus:ring-ring" />
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button disabled={busy || mode === "loading"} className="w-full">{busy ? "Verificando..." : mode === "codes" ? "Já guardei, continuar" : "Confirmar"}</Button>
        {mode === "verify" && <Button type="button" variant="link" className="w-full" onClick={() => { setMode("recover"); setCode(""); setError(""); }}>Usar código de recuperação</Button>}
        {mode === "recover" && <Button type="button" variant="link" className="w-full" onClick={() => { setMode("verify"); setCode(""); setError(""); }}>Voltar ao autenticador</Button>}
        {mode !== "codes" && <Button type="button" variant="link" className="w-full" onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); }}>Sair</Button>}
      </form>
    </div>
  );
}
