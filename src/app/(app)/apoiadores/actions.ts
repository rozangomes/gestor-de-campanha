"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { apoiadores } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { apoiadorSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof apoiadorSchema.parse>) {
  return {
    nome: data.nome,
    telefone: toNullable(data.telefone),
    municipio: data.municipio,
    bairro: toNullable(data.bairro),
    liderancaId: toNullable(data.liderancaId),
    acordoId: toNullable(data.acordoId),
    origem: data.origem,
    status: data.status,
    dataCadastro: data.dataCadastro,
    observacoes: toNullable(data.observacoes),
  };
}

export async function createApoiador(values: unknown) {
  const profile = await requireModuleAccess("apoiadores");
  if (!canWrite(profile.role, "apoiadores")) {
    throw new Error("Sem permissão para cadastrar apoiadores.");
  }

  const data = apoiadorSchema.parse(values);
  await db.insert(apoiadores).values({ ...buildValues(data), createdBy: profile.id });

  revalidatePath("/apoiadores");
  redirect("/apoiadores");
}

export async function updateApoiador(id: string, values: unknown) {
  const profile = await requireModuleAccess("apoiadores");
  if (!canWrite(profile.role, "apoiadores")) {
    throw new Error("Sem permissão para editar apoiadores.");
  }

  const data = apoiadorSchema.parse(values);
  await db
    .update(apoiadores)
    .set({ ...buildValues(data), updatedAt: new Date() })
    .where(eq(apoiadores.id, id));

  revalidatePath("/apoiadores");
  redirect("/apoiadores");
}

export async function deleteApoiador(id: string) {
  const profile = await requireModuleAccess("apoiadores");
  if (!canDelete(profile.role, "apoiadores")) {
    redirect(`/apoiadores?erro=${encodeURIComponent("Sem permissão para excluir apoiadores.")}`);
  }

  await db.delete(apoiadores).where(eq(apoiadores.id, id));

  revalidatePath("/apoiadores");
  redirect("/apoiadores");
}
