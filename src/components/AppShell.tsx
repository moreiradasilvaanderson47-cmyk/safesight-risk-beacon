import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Building2, Camera, ClipboardCheck, History, LayoutDashboard, LogOut, Menu, ShieldCheck, UserSquare2, Users, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdministrationAccess } from "@/lib/permissions.functions";
import { StepUpDialog } from "@/components/StepUpDialog";
import { Button } from "@/components/ui/button";
import { companyQuery, DEFAULT_COMPANY_NAME } from "@/lib/store";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/alertas", label: "Central de alertas", icon: Bell },
  { to: "/setores", label: "Setores e supervisores", icon: Building2 },
  { to: "/cameras", label: "Câmeras", icon: Camera },
  { to: "/ocorrencias", label: "Histórico de ocorrências", icon: History },
  { to: "/acoes", label: "Ações corretivas", icon: ClipboardCheck },
  { to: "/funcionarios", label: "Funcionários", icon: UserSquare2 },
  { to: "/usuarios", label: "Usuários", icon: Users },
] as const;

export function AppShell({ children, publicView = false }: { children: ReactNode; publicView?: boolean }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const checkAdministration = useServerFn(getAdministrationAccess);
  const { data: company = DEFAULT_COMPANY_NAME } = useQuery(companyQuery);
  const { data: isAdmin } = useQuery({ queryKey: ["administration-access"], queryFn: () => checkAdministration(), enabled: !publicView });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  const nav = (
    <nav className="space-y-1">
      {NAV.filter((item) => (item.to !== "/usuarios" || isAdmin === true) && (item.to !== "/funcionarios" || !publicView)).map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          activeOptions={{ exact: to === "/dashboard" }}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"
          activeProps={{ className: "bg-sidebar-accent !text-sidebar-foreground font-medium" }}
        >
          <Icon className="h-4 w-4" /> {label}
        </Link>
      ))}
    </nav>
  );
  const brand = (
    <div className="flex items-center gap-2 px-3 py-4">
      <ShieldCheck className="h-7 w-7 text-alert" />
      <Link to="/" className="leading-tight"><span className="block font-display text-lg font-bold text-sidebar-foreground">Safety Vision</span><span className="block text-xs font-medium text-alert">{company}</span></Link>
    </div>
  );
  const signOutBtn = publicView ? (
    <Button asChild variant="ghost" className="justify-start text-sidebar-foreground"><Link to="/auth"><LogOut className="h-4 w-4" />Entrar</Link></Button>
  ) : (
    <button
      onClick={handleSignOut}
      className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent"
    >
      <LogOut className="h-4 w-4" /> Sair
    </button>
  );
  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="hidden w-64 shrink-0 bg-sidebar p-3 lg:flex lg:flex-col">
        {brand}
        <div className="flex-1">{nav}</div>
        {signOutBtn}
      </aside>
      <header className="flex items-center justify-between bg-sidebar px-3 lg:hidden">
        {brand}
        <button aria-label="Menu" onClick={() => setOpen(true)} className="p-2 text-sidebar-foreground"><Menu /></button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 bg-foreground/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="flex h-full w-72 flex-col bg-sidebar p-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">{brand}<button aria-label="Fechar" onClick={() => setOpen(false)} className="text-sidebar-foreground"><X /></button></div>
            <div className="flex-1">{nav}</div>
            {signOutBtn}
          </aside>
        </div>
      )}
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      {!publicView && <StepUpDialog />}
    </div>
  );
}
