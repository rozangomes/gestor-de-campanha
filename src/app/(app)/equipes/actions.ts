"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { equipes } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { equipeSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof equipeSchema.parse>) {
  return {
    nome: data.nome,
    cpf: toNullable(data.cpf),
    telefone: toNullable(data.telefone),
    funcao: data.funcao,
    municipio: data.municipio,
    supervisorId: toNullable(data.supervisorId),
    liderancaId: toNullable(data.liderancaId),
    valorContratado: String(data.valorContratado),
    formaPagamento: data.formaPagamento ? data.formaPagamento : null,
    pix: toNullable(data.pix),
    status: data.status,
    contratoUrl: toNullable(data.contratoUrl),
    observacoes: toNullable(data.observacoes),
  };
}

export async function createEquipe(values: unknown) {
  const profile = await requireModuleAccess("equipes");
  if (!canWrite(profile.role, "equipes")) {
    throw new Error("Sem permissão para cadastrar equipe.");
  }

  const data = equipeSchema.parse(values);
  await db.insert(equipes).values({ ...buildValues(data), createdBy: profile.id });

  revalidatePath("/equipes");
  redirect("/equipes");
}

export async function updateEquipe(id: string, values: unknown) {
  const profile = await requireModuleAccess("equipes");
  if (!canWrite(profile.role, "equipes")) {
    throw new Error("Sem permissão para editar equipe.");
  }

  const data = equipeSchema.parse(values);

  if (data.supervisorId === id) {
    throw new Error("Um membro da equipe não pode ser supervisor de si mesmo.");
  }

  await db
    .update(equipes)
    .set({ ...buildValues(data), updatedAt: new Date() })
    .where(eq(equipes.id, id));

  revalidatePath("/equipes");
  redirect("/equipes");
}

export async function deleteEquipe(id: string) {
  const profile = await requireModuleAccess("equipes");
  if (!canDelete(profile.role, "equipes")) {
    redirect(`/equipes?erro=${encodeURIComponent("Sem permissão para excluir equipe.")}`);
  }

  await db.delete(equipes).where(eq(equipes.id, id));

  revalidatePath("/equipes");
  redirect("/equipes");
}
