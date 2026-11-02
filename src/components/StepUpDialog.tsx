import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { registerStepUp, verifyTotp } from "@/lib/mfa";

export function StepUpDialog() {
  const [resolver, setResolver] = useState<((ok: boolean) => void) | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    registerStepUp((resolve) => { setCode(""); setError(""); setResolver(() => resolve); });
    return () => registerStepUp(null);
  }, []);

  if (!resolver) return null;
  const close = (ok: boolean) => { resolver(ok); setResolver(null); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try { await verifyTotp(code); close(true); }
    catch { setError("Código inválido ou expirado. Tente novamente."); }
    finally { setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-card p-6">
        <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-alert" /><h2 className="font-display text-lg font-semibold">Confirme sua identidade</h2></div>
        <p className="text-sm text-muted-foreground">Esta é uma ação sensível. Digite o código de 6 dígitos do seu aplicativo autenticador.</p>
        <input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="\d{6}" required value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-center text-lg tracking-widest outline-none focus:ring-2 focus:ring-ring" />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="flex-1" onClick={() => close(false)}>Cancelar</Button>
          <Button disabled={busy} className="flex-1">{busy ? "Verificando..." : "Confirmar"}</Button>
        </div>
      </form>
    </div>
  );
}
