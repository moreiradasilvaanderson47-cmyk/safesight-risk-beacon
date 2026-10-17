import { useSyncExternalStore } from "react";

/**
 * Camada de dados temporária (somente memória da sessão).
 * Nenhum banco está conectado: os registros somem ao recarregar a página.
 * Para integrar o Lovable Cloud, substitua as funções deste módulo por
 * chamadas ao banco mantendo a mesma interface (list/add/update/remove).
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

const data: Record<string, Row[]> = {};
const listeners = new Set<() => void>();
const EMPTY: Row[] = [];
const emit = () => listeners.forEach((l) => l());

export const DATABASE_CONNECTED = false;

export const repo = {
  list: (k: CollectionKey) => data[k] ?? EMPTY,
  add(k: CollectionKey, values: Record<string, string>) {
    const row: Row = { ...values, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    data[k] = [row, ...(data[k] ?? [])];
    emit();
  },
  update(k: CollectionKey, id: string, values: Record<string, string>) {
    data[k] = (data[k] ?? []).map((r) => (r.id === id ? { ...r, ...values } : r));
    emit();
  },
  remove(k: CollectionKey, id: string) {
    data[k] = (data[k] ?? []).filter((r) => r.id !== id);
    emit();
  },
};

export function useCollection(k: CollectionKey) {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => repo.list(k),
    () => EMPTY,
  );
}
