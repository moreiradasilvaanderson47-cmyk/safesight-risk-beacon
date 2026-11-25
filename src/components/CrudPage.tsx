import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { repo, useCollection, type CollectionKey, type Row } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AlertEvidence } from "@/components/AlertEvidence";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "select" | "datetime-local" | "date" | "textarea";
  options?: string[];
  required?: boolean;
  filter?: boolean;
  hideInTable?: boolean;
};

type Props = {
  title: string;
  subtitle: string;
  collection: CollectionKey;
  fields: Field[];
  itemLabel: string;
  emptyText?: string;
};

const inputCls =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

export function Badge({ value }: { value: string }) {
  const v = value?.toLowerCase() ?? "";
  const tone =
    v === "crítica" || v === "alta" || v === "pendente" || v === "aberta"
      ? "bg-alert/15 text-alert"
      : v === "resolvido" || v === "resolvida" || v === "concluída" || v === "ativa" || v === "ativo"
        ? "bg-success/15 text-success"
        : "bg-muted text-muted-foreground";
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{value || "—"}</span>;
}

export function CrudPage({ title, subtitle, collection, fields, itemLabel, emptyText }: Props) {
  const rows = useCollection(collection);
  const [editing, setEditing] = useState<Row | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const filterFields = fields.filter((f) => f.filter && f.options);
  const tableFields = fields.filter((f) => !f.hideInTable);

  const visible = useMemo(
    () =>
      rows.filter(
        (r) =>
          (!q || fields.some((f) => (r[f.name] ?? "").toLowerCase().includes(q.toLowerCase()))) &&
          Object.entries(filters).every(([k, v]) => !v || r[k] === v),
      ),
    [rows, q, filters, fields],
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSaving(true);
    try {
      const saved = editing ? await repo.update(collection, editing.id, values) : await repo.add(collection, values);
      if (saved) { setOpen(false); setEditing(null); }
    } catch { toast.error("Não foi possível salvar. Tente novamente."); }
    finally { setSaving(false); }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> Novo {itemLabel}
        </button>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input className={`${inputCls} pl-9`} placeholder="Buscar..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {filterFields.map((f) => (
          <select
            key={f.name}
            className={`${inputCls} sm:w-44`}
            value={filters[f.name] ?? ""}
            onChange={(e) => setFilters({ ...filters, [f.name]: e.target.value })}
          >
            <option value="">{f.label}: todos</option>
            {f.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          {rows.length === 0 ? (emptyText ?? `Nenhum ${itemLabel} cadastrado.`) : "Nenhum resultado para os filtros."}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
                <tr>
                  {tableFields.map((f) => (
                    <th key={f.name} className="px-4 py-3 font-medium">{f.label}</th>
                  ))}
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    {tableFields.map((f) => (
                      <td key={f.name} className="px-4 py-3">
                        {f.type === "select" ? <Badge value={r[f.name] ?? ""} /> : <>{fmt(r[f.name], f.type)}{collection === "alertas" && f.name === "horario" && <AlertEvidence evidence={getAlertImage(r)} description={r.descricao || r.categoria || "Alerta"} />}</>}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right"><RowActions r={r} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">
            {visible.map((r) => (
              <div key={r.id} className="rounded-lg border border-border bg-card p-4">
                <div className="mb-2 flex justify-between gap-2">
                  <strong>{fields[0] ? r[fields[0].name] : ""}</strong>
                  <RowActions r={r} />
                </div>
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  {tableFields.slice(1).map((f) => (
                    <div key={f.name}>
                      <dt className="text-muted-foreground">{f.label}</dt>
                      <dd>{f.type === "select" ? <Badge value={r[f.name] ?? ""} /> : <>{fmt(r[f.name], f.type)}{collection === "alertas" && f.name === "horario" && <AlertEvidence evidence={getAlertImage(r)} description={r.descricao || r.categoria || "Alerta"} />}</>}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 sm:items-center" onClick={() => setOpen(false)}>
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-xl bg-card p-6 sm:rounded-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">{editing ? "Editar" : "Novo"} {itemLabel}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Fechar"><X className="h-5 w-5" /></button>
            </div>
            {fields.map((f) => (
              <label key={f.name} className="block space-y-1 text-sm">
                <span className="font-medium">{f.label}{f.required && " *"}</span>
                {f.type === "select" ? (
                  <select name={f.name} required={f.required} defaultValue={editing?.[f.name] ?? ""} className={inputCls}>
                    <option value="" disabled>Selecione</option>
                    {f.options?.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea name={f.name} required={f.required} defaultValue={editing?.[f.name]} rows={3} className={inputCls} />
                ) : (
                  <input name={f.name} type={f.type ?? "text"} required={f.required} defaultValue={editing?.[f.name]} className={inputCls} />
                )}
              </label>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-input px-4 py-2 text-sm">Cancelar</button>
              <Button disabled={saving}>{saving ? "Salvando..." : "Salvar"}</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );

  function RowActions({ r }: { r: Row }) {
    return (
      <span className="inline-flex gap-1">
        <button aria-label="Editar" onClick={() => { setEditing(r); setOpen(true); }} className="rounded p-1.5 hover:bg-muted"><Pencil className="h-4 w-4" /></button>
        <button aria-label="Excluir" onClick={() => confirm("Excluir este registro?") && repo.remove(collection, r.id)} className="rounded p-1.5 text-destructive hover:bg-muted"><Trash2 className="h-4 w-4" /></button>
      </span>
    );
  }
}

function getAlertImage(row: Row) {
  return row.foto_url || row.image_url || row.evidencia_url || row.imagem_url || row.evidencia_local || null;
}

function fmt(v: string | undefined, type?: string) {
  if (!v) return "—";
  if (type === "datetime-local") return new Date(v).toLocaleString("pt-BR");
  if (type === "date") return new Date(v + "T00:00").toLocaleDateString("pt-BR");
  return v;
}
