"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { eventoLiderancas, eventos } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { eventoSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof eventoSchema.parse>) {
  return {
    nome: data.nome,
    municipio: data.municipio,
    bairro: toNullable(data.bairro),
    data: new Date(data.data),
    responsavel: toNullable(data.responsavel),
    estruturaId: toNullable(data.estruturaId),
    custoPrevisto: String(data.custoPrevisto),
    custoRealizado: String(data.custoRealizado),
    publicoEstimado: data.publicoEstimado,
    publicoPresente: data.publicoPresente,
    apoiadoresCadastradosEvento: data.apoiadoresCadastradosEvento,
    observacoes: toNullable(data.observacoes),
  };
}

export async function createEvento(values: unknown) {
  const profile = await requireModuleAccess("eventos");
  if (!canWrite(profile.role, "eventos")) {
    throw new Error("Sem permissão para cadastrar eventos.");
  }

  const data = eventoSchema.parse(values);

  await db.transaction(async (tx) => {
    const [evento] = await tx
      .insert(eventos)
      .values({ ...buildValues(data), createdBy: profile.id })
      .returning({ id: eventos.id });

    if (data.liderancasIds.length > 0) {
      await tx
        .insert(eventoLiderancas)
        .values(data.liderancasIds.map((liderancaId) => ({ eventoId: evento.id, liderancaId })));
    }
  });

  revalidatePath("/eventos");
  redirect("/eventos");
}

export async function updateEvento(id: string, values: unknown) {
  const profile = await requireModuleAccess("eventos");
  if (!canWrite(profile.role, "eventos")) {
    throw new Error("Sem permissão para editar eventos.");
  }

  const data = eventoSchema.parse(values);

  await db.transaction(async (tx) => {
    await tx
      .update(eventos)
      .set({ ...buildValues(data), updatedAt: new Date() })
      .where(eq(eventos.id, id));

    await tx.delete(eventoLiderancas).where(eq(eventoLiderancas.eventoId, id));

    if (data.liderancasIds.length > 0) {
      await tx
        .insert(eventoLiderancas)
        .values(data.liderancasIds.map((liderancaId) => ({ eventoId: id, liderancaId })));
    }
  });

  revalidatePath("/eventos");
  redirect("/eventos");
}

export async function deleteEvento(id: string) {
  const profile = await requireModuleAccess("eventos");
  if (!canDelete(profile.role, "eventos")) {
    redirect(`/eventos?erro=${encodeURIComponent("Sem permissão para excluir eventos.")}`);
  }

  await db.delete(eventos).where(eq(eventos.id, id));

  revalidatePath("/eventos");
  redirect("/eventos");
}
