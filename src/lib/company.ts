import { supabase } from "@/integrations/supabase/client";

export const DEFAULT_COMPANY_NAME = "Frigo Sol";
export const PHOTO_BUCKET = "funcionarios-fotos";

export function cleanCompanyName(value: string) {
  const name = value.replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 80) return null;
  return name;
}

export async function readCompanyName() {
  const { data } = await supabase.from("company_settings").select("company_name").eq("id", true).maybeSingle();
  return data?.company_name || DEFAULT_COMPANY_NAME;
}

export async function saveCompanyName(value: string) {
  const name = cleanCompanyName(value);
  if (!name) throw new Error("Informe um nome entre 2 e 80 caracteres.");
  const { data: auth } = await supabase.auth.getUser();
  const { error } = await supabase.from("company_settings")
    .upsert({ id: true, company_name: name, updated_by: auth.user?.id ?? null, updated_at: new Date().toISOString() });
  if (error) throw new Error("Somente Administradores com verificação em duas etapas podem alterar o nome.");
  return name;
}

export type Funcionario = { id: string; codigo: string; nome_completo: string; setor: string | null; foto_path: string | null; status: string; fotoUrl?: string | null };
export type AlertProfile = { alerta_externo_id: string; area_risco: string; funcionario: Funcionario | null };

async function withPhotos(list: Funcionario[]) {
  const paths = list.map((f) => f.foto_path).filter((p): p is string => !!p);
  if (!paths.length) return list;
  const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600);
  const urls = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return list.map((f) => ({ ...f, fotoUrl: f.foto_path ? urls.get(f.foto_path) ?? null : null }));
}

export async function listFuncionarios() {
  const { data, error } = await supabase.from("funcionarios").select("id,codigo,nome_completo,setor,foto_path,status").order("nome_completo");
  if (error) throw error;
  return withPhotos(data ?? []);
}

export async function saveFuncionario(values: { id?: string | undefined; codigo: string; nome_completo: string; setor: string; status: string }, photo: File | null) {
  let foto_path: string | undefined;
  if (photo) {
    if (!photo.type.startsWith("image/") || photo.size > 5 * 1024 * 1024) throw new Error("Envie uma imagem de até 5 MB.");
    foto_path = `${crypto.randomUUID()}.${photo.name.split(".").pop()?.toLowerCase() || "jpg"}`;
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(foto_path, photo, { contentType: photo.type });
    if (error) throw new Error("Não foi possível enviar a foto. Verifique seu perfil de acesso.");
  }
  const row = { codigo: values.codigo.trim(), nome_completo: values.nome_completo.trim(), setor: values.setor.trim() || null, status: values.status, ...(foto_path ? { foto_path } : {}) };
  const { error } = values.id
    ? await supabase.from("funcionarios").update(row).eq("id", values.id)
    : await supabase.from("funcionarios").insert(row);
  if (error) throw new Error(error.code === "23505" ? "Já existe um funcionário com este ID." : "Não foi possível salvar. Verifique seu perfil de acesso.");
}

export async function deleteFuncionario(id: string) {
  const { error } = await supabase.from("funcionarios").delete().eq("id", id);
  if (error) throw new Error("Não foi possível excluir (o funcionário pode estar vinculado a alertas).");
}

export async function listAlertProfiles(alertIds: string[]): Promise<Record<string, AlertProfile>> {
  if (!alertIds.length) return {};
  const { data, error } = await supabase.from("alerta_funcionarios")
    .select("alerta_externo_id,area_risco,funcionarios(id,codigo,nome_completo,setor,foto_path,status)")
    .in("alerta_externo_id", alertIds);
  if (error) throw error;
  const funcs = await withPhotos((data ?? []).map((r) => r.funcionarios as Funcionario).filter(Boolean));
  const byId = new Map(funcs.map((f) => [f.id, f]));
  return Object.fromEntries((data ?? []).map((r) => [r.alerta_externo_id, {
    alerta_externo_id: r.alerta_externo_id, area_risco: r.area_risco,
    funcionario: r.funcionarios ? byId.get((r.funcionarios as Funcionario).id) ?? null : null,
  }]));
}

export async function linkAlert(alertId: string, funcionarioId: string, area: string) {
  const area_risco = area.trim();
  if (!area_risco) throw new Error("Informe a Área de Risco.");
  const { data: auth } = await supabase.auth.getUser();
  const { error } = await supabase.from("alerta_funcionarios")
    .upsert({ alerta_externo_id: alertId, funcionario_id: funcionarioId, area_risco, created_by: auth.user?.id ?? null, updated_at: new Date().toISOString() }, { onConflict: "alerta_externo_id" });
  if (error) throw new Error("Não foi possível vincular. Verifique seu perfil de acesso.");
}
export const companyQuery = { queryKey: ["company-name"], queryFn: readCompanyName };
