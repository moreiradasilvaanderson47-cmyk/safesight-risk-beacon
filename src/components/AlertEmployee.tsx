import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, UserRound, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { linkAlert, listFuncionarios, type AlertProfile, type Funcionario } from "@/lib/store";

export function EmployeePhoto({ f, size = "h-14 w-14" }: { f: Funcionario | null; size?: string }) {
  return f?.fotoUrl
    ? <img src={f.fotoUrl} alt={`Foto de ${f.nome_completo}`} className={`${size} shrink-0 rounded-md object-cover`} />
    : <div className={`${size} flex shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground`}><UserRound className="h-6 w-6" /></div>;
}

export function AlertEmployeeCard({ alertId, profile, signedIn }: { alertId: string; profile?: AlertProfile | undefined; signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  if (!signedIn) return <p className="mt-2 text-xs text-muted-foreground">Ficha do funcionário disponível após o login corporativo.</p>;
  return <>
    {profile ? <div className="mt-2 flex items-center gap-3 rounded-md border border-border bg-muted/40 p-2">
      <EmployeePhoto f={profile.funcionario} />
      <div className="min-w-0 text-xs">
        <p className="truncate text-sm font-medium">{profile.funcionario?.nome_completo ?? "Funcionário removido"}</p>
        <p className="text-muted-foreground">ID: {profile.funcionario?.codigo ?? "—"}</p>
        <p className="flex items-center gap-1 font-medium text-alert"><MapPin className="h-3 w-3" />{profile.area_risco}</p>
      </div>
      <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setOpen(true)}>Alterar</Button>
    </div> : <Button variant="outline" size="sm" className="mt-2" onClick={() => setOpen(true)}><Link2 className="h-4 w-4" />Vincular funcionário</Button>}
    {open && <LinkDialog alertId={alertId} profile={profile} onClose={() => setOpen(false)} />}
  </>;
}

function LinkDialog({ alertId, profile, onClose }: { alertId: string; profile?: AlertProfile | undefined; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data: funcs = [], isLoading } = useQuery({ queryKey: ["funcionarios"], queryFn: listFuncionarios });
  const [funcId, setFuncId] = useState(profile?.funcionario?.id ?? "");
  const [area, setArea] = useState(profile?.area_risco ?? "");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!funcId) { toast.error("Selecione um funcionário."); return; }
    setBusy(true);
    try { await linkAlert(alertId, funcId, area); await queryClient.invalidateQueries({ queryKey: ["alert-profiles"] }); toast.success("Funcionário vinculado."); onClose(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Erro ao vincular."); }
    finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={(o) => !o && onClose()}>
    <DialogContent>
      <DialogHeader><DialogTitle>Funcionário do alerta</DialogTitle><DialogDescription>Informe quem estava envolvido e a Área de Risco exata.</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1 text-sm"><span className="font-medium">Funcionário</span>
          <select required className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={funcId} onChange={(e) => setFuncId(e.target.value)}>
            <option value="">{isLoading ? "Carregando..." : funcs.length ? "Selecione" : "Nenhum funcionário cadastrado"}</option>
            {funcs.map((f) => <option key={f.id} value={f.id}>{f.nome_completo} ({f.codigo})</option>)}
          </select>
        </label>
        <label className="block space-y-1 text-sm"><span className="font-medium">Área de Risco</span>
          <Input required maxLength={120} list="areas-risco" placeholder="Ex.: Setor Elétrico" value={area} onChange={(e) => setArea(e.target.value)} />
          <datalist id="areas-risco"><option value="Setor Elétrico" /><option value="Área de Máquinas" /><option value="Galpão Principal" /></datalist>
        </label>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Salvando..." : "Salvar"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
