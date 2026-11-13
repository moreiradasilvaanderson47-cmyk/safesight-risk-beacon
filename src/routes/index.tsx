import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Building2, Cog, KeyRound, Pencil } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_COMPANY_NAME, readCompanyName, saveCompanyName } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Safety Vision | Prevenção de acidentes do trabalho" },
    { name: "description", content: "Safety Vision: monitoramento de alertas e ações de segurança do trabalho para a sua empresa." },
    { property: "og:title", content: "Safety Vision" },
    { property: "og:description", content: "Prevenção de acidentes do trabalho com alertas, câmeras e ações corretivas." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Cover,
});

export const companyQuery = { queryKey: ["company-name"], queryFn: readCompanyName };

function Cover() {
  const queryClient = useQueryClient();
  const { data: company = DEFAULT_COMPANY_NAME } = useQuery(companyQuery);
  const [signedIn, setSignedIn] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session)); }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const name = await saveCompanyName(draft);
      queryClient.setQueryData(companyQuery.queryKey, name);
      setEditing(false);
      toast.success("Nome da empresa atualizado.");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Não foi possível salvar."); }
    finally { setBusy(false); }
  }

  return <main className="flex min-h-screen flex-col items-center justify-center bg-sidebar px-4 py-10 text-sidebar-foreground">
    <div className="flex w-full max-w-md flex-col items-center text-center">
      <Cog className="h-20 w-20 text-alert motion-safe:animate-[spin_12s_linear_infinite]" aria-hidden />
      <h1 className="mt-6 font-display text-4xl font-bold sm:text-5xl">Safety Vision</h1>
      <p className="mt-2 text-sm text-sidebar-foreground/70">Prevenção de acidentes do trabalho</p>

      {editing ? <form onSubmit={submit} className="mt-6 flex w-full gap-2">
        <Input aria-label="Nome da empresa" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={80} className="bg-background text-foreground" autoFocus />
        <Button type="submit" disabled={busy}>{busy ? "..." : "Salvar"}</Button>
        <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
      </form> : <div className="mt-6 flex items-center gap-2 rounded-full border border-alert/60 px-5 py-2">
        <Building2 className="h-4 w-4 text-alert" />
        <span className="font-display text-lg font-semibold tracking-wide">{company}</span>
        {signedIn && <button aria-label="Editar nome da empresa" title="Editar nome da empresa" onClick={() => { setDraft(company); setEditing(true); }} className="text-sidebar-foreground/70 hover:text-sidebar-foreground"><Pencil className="h-4 w-4" /></button>}
      </div>}

      <Button asChild size="lg" className="mt-10 w-full bg-alert text-alert-foreground hover:bg-alert/90">
        <Link to="/dashboard">Entrar <ArrowRight className="h-4 w-4" /></Link>
      </Button>
      <p className="mt-2 text-xs text-sidebar-foreground/60">Senha opcional: o Dashboard abre sem senha.</p>

      <Button asChild variant="ghost" className="mt-6 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground">
        <Link to="/auth"><KeyRound className="h-4 w-4" />Login corporativo / cadastro</Link>
      </Button>
      {!signedIn && <p className="mt-1 text-xs text-sidebar-foreground/60">Entre como Administrador para alterar o nome da empresa.</p>}
    </div>
  </main>;
}
