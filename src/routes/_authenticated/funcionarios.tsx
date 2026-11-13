import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmployeePhoto } from "@/components/AlertEmployee";
import { confirmSensitiveAction } from "@/lib/mfa";
import { deleteFuncionario, listFuncionarios, saveFuncionario, type Funcionario } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/funcionarios")({
  head: () => ({ meta: [
    { title: "Funcionários | Safety Vision" },
    { name: "description", content: "Cadastro de funcionários com foto para identificação em alertas." },
    { property: "og:title", content: "Funcionários | Safety Vision" },
    { property: "og:description", content: "Cadastro de funcionários com foto." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FuncionariosPage,
});

function FuncionariosPage() {
  const queryClient = useQueryClient();
  const { data = [], isLoading, error } = useQuery({ queryKey: ["funcionarios"], queryFn: listFuncionarios });
  const [editing, setEditing] = useState<Funcionario | "new" | null>(null);
  const [search, setSearch] = useState("");
  const list = data.filter((f) => `${f.nome_completo} ${f.codigo} ${f.setor ?? ""}`.toLowerCase().includes(search.toLowerCase()));

  async function remove(f: Funcionario) {
    if (!window.confirm(`Excluir ${f.nome_completo}?`)) return;
    if (!(await confirmSensitiveAction())) return;
    try { await deleteFuncionario(f.id); toast.success("Funcionário excluído."); void queryClient.invalidateQueries({ queryKey: ["funcionarios"] }); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Erro ao excluir."); }
  }

  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="font-display text-2xl font-bold">Funcionários</h1><p className="text-sm text-muted-foreground">Cadastro com foto para identificar funcionários nos alertas</p></div>
      <Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" />Novo funcionário</Button>
    </div>
    <Input placeholder="Buscar por nome, ID ou setor" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
    {error ? <p role="alert" className="text-sm text-destructive">Não foi possível carregar os funcionários.</p>
      : isLoading ? <p className="text-sm text-muted-foreground">Carregando...</p>
      : list.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Nenhum funcionário cadastrado.</p>
      : <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((f) => <li key={f.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
          <EmployeePhoto f={f} size="h-16 w-16" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium">{f.nome_completo}</p>
            <p className="text-xs text-muted-foreground">ID: {f.codigo}{f.setor ? ` · ${f.setor}` : ""}</p>
            <p className="text-xs text-muted-foreground">{f.status}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Editar" onClick={() => setEditing(f)}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" aria-label="Excluir" onClick={() => void remove(f)}><Trash2 className="h-4 w-4" /></Button>
        </li>)}
      </ul>}
    {editing && <EmployeeForm initial={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
  </div>;
}

function EmployeeForm({ initial, onClose }: { initial: Funcionario | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [codigo, setCodigo] = useState(initial?.codigo ?? "");
  const [nome, setNome] = useState(initial?.nome_completo ?? "");
  const [setor, setSetor] = useState(initial?.setor ?? "");
  const [status, setStatus] = useState(initial?.status ?? "Ativo");
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveFuncionario({ id: initial?.id, codigo, nome_completo: nome, setor, status }, photo);
      await queryClient.invalidateQueries({ queryKey: ["funcionarios"] });
      toast.success("Funcionário salvo.");
      onClose();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Erro ao salvar."); }
    finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={(o) => !o && onClose()}>
    <DialogContent>
      <DialogHeader><DialogTitle>{initial ? "Editar funcionário" : "Novo funcionário"}</DialogTitle><DialogDescription>A foto fica em armazenamento privado e só aparece para usuários logados.</DialogDescription></DialogHeader>
      <form onSubmit={submit} className="space-y-3 text-sm">
        <label className="block space-y-1"><span className="font-medium">Nome completo</span><Input required maxLength={120} value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <label className="block space-y-1"><span className="font-medium">ID do funcionário</span><Input required maxLength={40} value={codigo} onChange={(e) => setCodigo(e.target.value)} /></label>
        <label className="block space-y-1"><span className="font-medium">Setor</span><Input maxLength={80} value={setor} onChange={(e) => setSetor(e.target.value)} /></label>
        <label className="block space-y-1"><span className="font-medium">Status</span>
          <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}><option>Ativo</option><option>Inativo</option></select>
        </label>
        <label className="block space-y-1"><span className="font-medium">Foto do rosto {initial?.foto_path && "(deixe vazio para manter)"}</span><Input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} /></label>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Salvando..." : "Salvar"}</Button>
      </form>
    </DialogContent>
  </Dialog>;
}
