import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { confirmSensitiveAction } from "@/lib/mfa";
import { queryOptions } from "@tanstack/react-query";
import { getExternalAlerts } from "@/lib/external-alerts.functions";
export { getExternalAlerts } from "@/lib/external-alerts.functions";

export const externalAlertsQuery = queryOptions({
  queryKey: ["external-dashboard-alerts"],
  queryFn: () => getExternalAlerts(),
  refetchInterval: 30_000,
  staleTime: 10_000,
});

/**
 * Camada de dados conectada ao banco (Lovable Cloud).
 * Mantém a interface list/add/update/remove usada pelas telas.
 */
export type Row = Record<string, string> & { id: string; createdAt: string };

export type CollectionKey =
  | "alertas"
  | "setores"
  | "supervisores"
  | "cameras"
  | "ocorrencias"
  | "acoes"
  | "usuarios";

export const DATABASE_CONNECTED = true;

const TABLES: Record<Exclude<CollectionKey, "usuarios">, string> = {
  alertas: "alertas",
  setores: "setores",
  supervisores: "supervisores",
  cameras: "cameras",
  ocorrencias: "ocorrencias",
  acoes: "acoes",
};

const PERFIL_TO_ROLE: Record<string, "administrador" | "safety" | "supervisor"> = {
  Administrador: "administrador",
  Safety: "safety",
  Supervisor: "supervisor",
};
const ROLE_TO_PERFIL: Record<string, string> = {
  administrador: "Administrador",
  safety: "Safety",
  supervisor: "Supervisor",
};

const cache: Record<string, Row[]> = {};
const loading = new Set<string>();
const listeners = new Set<() => void>();
const EMPTY: Row[] = [];
let generation = 0;
const emit = () => listeners.forEach((l) => l());

function toRow(r: Record<string, unknown>): Row {
  const out: Row = { id: String(r["id"]), createdAt: String(r["created_at"] ?? "") };
  for (const [k, v] of Object.entries(r)) {
    if (k === "id" || k === "created_at") continue;
    out[k] = v == null ? "" : String(v);
  }
  return out;
}

function clean(values: Record<string, string>, keepEmpty: boolean) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(values)) {
    if (v === "" && !keepEmpty) continue;
    out[k] = v;
  }
  return out;
}

async function load(k: CollectionKey) {
  if (loading.has(k)) return;
  const currentGeneration = generation;
  loading.add(k);
  try {
    if (k === "usuarios") {
      const [{ data: profiles, error: e1 }, { data: roles, error: e2 }] = await Promise.all([
        supabase.from("profiles").select("*"),
        supabase.from("user_roles").select("*"),
      ]);
      if (e1) throw e1;
      if (e2) throw e2;
      if (currentGeneration !== generation) return;
      const roleByUser = new Map((roles ?? []).map((r) => [r.user_id, r.role]));
      cache["usuarios"] = (profiles ?? []).map((p) => ({
        ...toRow(p as Record<string, unknown>),
        perfil: ROLE_TO_PERFIL[roleByUser.get(p.id) ?? ""] ?? "",
      }));
    } else {
      const { data, error } = await supabase
        .from(TABLES[k] as never)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (currentGeneration !== generation) return;
      cache[k] = (data ?? []).map((r) => toRow(r as Record<string, unknown>));
    }
    emit();
  } catch (err) {
    console.error(err);
    toast.error("Não foi possível carregar os dados. Verifique seu login e tente novamente.");
  } finally {
    if (currentGeneration === generation) loading.delete(k);
  }
}

export function clearStore() {
  generation++;
  for (const key of Object.keys(cache)) delete cache[key];
  loading.clear();
  emit();
}

export function reloadAll() {
  for (const k of Object.keys(cache) as CollectionKey[]) void load(k);
}

export const repo = {
  list: (k: CollectionKey) => cache[k] ?? EMPTY,

  async add(k: CollectionKey, values: Record<string, string>) {
    if (k === "usuarios") {
      toast.info("Usuários são criados pela tela de cadastro (login). Aqui você edita nome, perfil e status.");
      return false;
    }
    const { data, error } = await supabase
      .from(TABLES[k] as never)
      .insert(clean(values, false) as never)
      .select()
      .single();
    if (error) {
      console.error(error);
      toast.error("Não foi possível salvar. Verifique se seu perfil permite esta ação.");
      return false;
    }
    cache[k] = [toRow(data as Record<string, unknown>), ...(cache[k] ?? [])];
    emit();
    toast.success("Registro salvo.");
    return true;
  },

  async update(k: CollectionKey, id: string, values: Record<string, string>) {
    if (k === "usuarios") {
      const role = values["perfil"] ? PERFIL_TO_ROLE[values["perfil"]] : undefined;
      if (!role) { toast.error("Selecione um perfil de acesso válido."); return false; }
      if (!(await confirmSensitiveAction())) { toast.info("Alteração cancelada: verificação não confirmada."); return false; }
      const { error } = await supabase.rpc("update_managed_user", {
        _id: id, _nome: values["nome"] ?? "", _status: values["status"] ?? "", _role: role,
      });
      if (error) {
        console.error(error);
        toast.error("Não foi possível atualizar o usuário.");
        return false;
      }
      await load("usuarios");
      toast.success("Usuário atualizado.");
      return true;
    }
    const { error } = await supabase
      .from(TABLES[k] as never)
      .update(clean(values, true) as never)
      .eq("id", id).select().single();
    if (error) {
      console.error(error);
      toast.error("Não foi possível salvar. Verifique se seu perfil permite esta ação.");
      return false;
    }
    cache[k] = (cache[k] ?? []).map((r) => (r.id === id ? { ...r, ...values } : r));
    emit();
    toast.success("Registro atualizado.");
    return true;
  },

  async remove(k: CollectionKey, id: string) {
    if (k === "usuarios") {
      toast.info("Contas de usuário não são excluídas por aqui. Altere o status para Inativo.");
      return;
    }
    if (!(await confirmSensitiveAction())) { toast.info("Exclusão cancelada: verificação não confirmada."); return; }
    const { data: deleted, error } = await supabase.from(TABLES[k] as never).delete().eq("id", id).select("id");
    if (!error && (deleted ?? []).length === 0) {
      toast.error("Exclusão não permitida. Confirme a verificação em duas etapas ou seu perfil de acesso.");
      return;
    }
    if (error) {
      console.error(error);
      toast.error("Não foi possível excluir. Verifique se seu perfil permite esta ação.");
      return;
    }
    cache[k] = (cache[k] ?? []).filter((r) => r.id !== id);
    emit();
    toast.success("Registro excluído.");
  },
};

export function useCollection(k: CollectionKey) {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      if (!cache[k] && !loading.has(k)) void load(k);
      return () => listeners.delete(l);
    },
    () => repo.list(k),
    () => EMPTY,
  );
}
export * from "@/lib/company";
