import "server-only";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles, type Profile } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";

export type Role = Profile["role"];

export const ROLES: Role[] = [
  "administrador",
  "coordenador_financeiro",
  "coordenador_politico",
  "operador",
  "consulta",
];

export const ROLE_LABELS: Record<Role, string> = {
  administrador: "Administrador",
  coordenador_financeiro: "Coordenador Financeiro",
  coordenador_politico: "Coordenador Político",
  operador: "Operador",
  consulta: "Consulta",
};

// Módulos usados pela navegação e pelas checagens de acesso em server actions/páginas.
export type Module =
  | "dashboard"
  | "acordos"
  | "liderancas"
  | "apoiadores"
  | "equipes"
  | "estruturas"
  | "financeiro"
  | "eventos"
  | "relatorios"
  | "alertas"
  | "usuarios";

// Esta é a autorização que efetivamente vale para os server actions/páginas, já que a conexão
// Drizzle usa credenciais diretas do Postgres e não passa pelas RLS policies (que dependem do
// JWT do usuário via PostgREST). As policies em drizzle/0001_rls_policies.sql são a segunda
// camada, para qualquer acesso via Supabase client/API pública.
const MODULE_ACCESS: Record<Module, Role[]> = {
  dashboard: ["administrador", "coordenador_financeiro", "coordenador_politico", "operador", "consulta"],
  acordos: ["administrador", "coordenador_politico", "operador", "consulta"],
  liderancas: ["administrador", "coordenador_politico", "operador", "consulta"],
  apoiadores: ["administrador", "coordenador_politico", "operador", "consulta"],
  equipes: ["administrador", "coordenador_financeiro", "coordenador_politico", "operador", "consulta"],
  estruturas: ["administrador", "coordenador_financeiro", "coordenador_politico", "operador", "consulta"],
  financeiro: ["administrador", "coordenador_financeiro", "operador", "consulta"],
  eventos: ["administrador", "coordenador_politico", "operador", "consulta"],
  relatorios: ["administrador", "coordenador_financeiro", "coordenador_politico", "consulta"],
  alertas: ["administrador", "coordenador_financeiro", "coordenador_politico", "consulta"],
  usuarios: ["administrador"],
};

// "Consulta" nunca escreve, mesmo em módulos que ela pode visualizar.
const WRITE_ROLES: Role[] = ["administrador", "coordenador_financeiro", "coordenador_politico", "operador"];
// Exclusão é mais sensível: operador pode cadastrar/editar mas não excluir.
const DELETE_ROLES: Role[] = ["administrador", "coordenador_financeiro", "coordenador_politico"];

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [profile] = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1);
  return profile ?? null;
}

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile || !profile.ativo) {
    redirect("/login");
  }
  return profile;
}

export function canAccessModule(role: Role, module: Module): boolean {
  return MODULE_ACCESS[module].includes(role);
}

export function getAllowedModules(role: Role): Module[] {
  return (Object.keys(MODULE_ACCESS) as Module[]).filter((module) =>
    MODULE_ACCESS[module].includes(role),
  );
}

export function canWrite(role: Role, module: Module): boolean {
  return canAccessModule(role, module) && WRITE_ROLES.includes(role);
}

export function canDelete(role: Role, module: Module): boolean {
  return canAccessModule(role, module) && DELETE_ROLES.includes(role);
}

// Chamar no topo de páginas/server actions restritos a um módulo específico.
export async function requireModuleAccess(module: Module): Promise<Profile> {
  const profile = await requireProfile();
  if (!canAccessModule(profile.role, module)) {
    redirect("/dashboard");
  }
  return profile;
}
