"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { liderancas } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { isForeignKeyViolation } from "@/lib/db-errors";
import { liderancaSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

export async function createLideranca(values: unknown) {
  const profile = await requireModuleAccess("liderancas");
  if (!canWrite(profile.role, "liderancas")) {
    throw new Error("Sem permissão para cadastrar lideranças.");
  }

  const data = liderancaSchema.parse(values);
  await db.insert(liderancas).values({
    nome: data.nome,
    fotoUrl: toNullable(data.fotoUrl),
    municipio: data.municipio,
    bairro: toNullable(data.bairro),
    telefone: toNullable(data.telefone),
    partido: toNullable(data.partido),
    cargo: toNullable(data.cargo),
    grauInfluencia: data.grauInfluencia,
    votosHistoricos: data.votosHistoricos,
    observacoes: toNullable(data.observacoes),
    createdBy: profile.id,
  });

  revalidatePath("/liderancas");
  redirect("/liderancas");
}

export async function updateLideranca(id: string, values: unknown) {
  const profile = await requireModuleAccess("liderancas");
  if (!canWrite(profile.role, "liderancas")) {
    throw new Error("Sem permissão para editar lideranças.");
  }

  const data = liderancaSchema.parse(values);
  await db
    .update(liderancas)
    .set({
      nome: data.nome,
      fotoUrl: toNullable(data.fotoUrl),
      municipio: data.municipio,
      bairro: toNullable(data.bairro),
      telefone: toNullable(data.telefone),
      partido: toNullable(data.partido),
      cargo: toNullable(data.cargo),
      grauInfluencia: data.grauInfluencia,
      votosHistoricos: data.votosHistoricos,
      observacoes: toNullable(data.observacoes),
      updatedAt: new Date(),
    })
    .where(eq(liderancas.id, id));

  revalidatePath("/liderancas");
  redirect("/liderancas");
}

export async function deleteLideranca(id: string) {
  const profile = await requireModuleAccess("liderancas");
  if (!canDelete(profile.role, "liderancas")) {
    redirect(`/liderancas?erro=${encodeURIComponent("Sem permissão para excluir lideranças.")}`);
  }

  try {
    await db.delete(liderancas).where(eq(liderancas.id, id));
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      redirect(
        `/liderancas?erro=${encodeURIComponent(
          "Não é possível excluir: há acordos, apoiadores ou equipes vinculados a esta liderança.",
        )}`,
      );
    }
    throw error;
  }

  revalidatePath("/liderancas");
  redirect("/liderancas");
}
