"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { estruturas } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { estruturaSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof estruturaSchema.parse>) {
  return {
    tipo: data.tipo,
    nomeDescricao: data.nomeDescricao,
    municipio: data.municipio,
    bairro: toNullable(data.bairro),
    responsavel: toNullable(data.responsavel),
    valor: String(data.valor),
    tipoValor: data.tipoValor,
    dataInicio: toNullable(data.dataInicio),
    dataFim: toNullable(data.dataFim),
    status: data.status,
    observacoes: toNullable(data.observacoes),
  };
}

export async function createEstrutura(values: unknown) {
  const profile = await requireModuleAccess("estruturas");
  if (!canWrite(profile.role, "estruturas")) {
    throw new Error("Sem permissão para cadastrar estruturas.");
  }

  const data = estruturaSchema.parse(values);
  await db.insert(estruturas).values({ ...buildValues(data), createdBy: profile.id });

  revalidatePath("/estruturas");
  redirect("/estruturas");
}

export async function updateEstrutura(id: string, values: unknown) {
  const profile = await requireModuleAccess("estruturas");
  if (!canWrite(profile.role, "estruturas")) {
    throw new Error("Sem permissão para editar estruturas.");
  }

  const data = estruturaSchema.parse(values);
  await db
    .update(estruturas)
    .set({ ...buildValues(data), updatedAt: new Date() })
    .where(eq(estruturas.id, id));

  revalidatePath("/estruturas");
  redirect("/estruturas");
}

export async function deleteEstrutura(id: string) {
  const profile = await requireModuleAccess("estruturas");
  if (!canDelete(profile.role, "estruturas")) {
    redirect(`/estruturas?erro=${encodeURIComponent("Sem permissão para excluir estruturas.")}`);
  }

  await db.delete(estruturas).where(eq(estruturas.id, id));

  revalidatePath("/estruturas");
  redirect("/estruturas");
}
