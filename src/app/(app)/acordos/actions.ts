"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { acordosPoliticos } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { isForeignKeyViolation } from "@/lib/db-errors";
import { acordoSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof acordoSchema.parse>) {
  return {
    liderancaId: data.liderancaId,
    cpfCnpj: toNullable(data.cpfCnpj),
    telefone: toNullable(data.telefone),
    municipio: data.municipio,
    bairro: toNullable(data.bairro),
    partido: toNullable(data.partido),
    cargoFuncao: toNullable(data.cargoFuncao),
    responsavelNegociacao: toNullable(data.responsavelNegociacao),
    valorNegociado: String(data.valorNegociado),
    formaPagamento: data.formaPagamento ? data.formaPagamento : null,
    status: data.status,
    votosPrometidos: data.votosPrometidos,
    apoiadoresPrometidos: data.apoiadoresPrometidos,
    coordenadoresVinculados: data.coordenadoresVinculados,
    gruposWhatsapp: data.gruposWhatsapp,
    eventosPrevistos: data.eventosPrevistos,
    observacoes: toNullable(data.observacoes),
  };
}

export async function createAcordo(values: unknown) {
  const profile = await requireModuleAccess("acordos");
  if (!canWrite(profile.role, "acordos")) {
    throw new Error("Sem permissão para cadastrar acordos políticos.");
  }

  const data = acordoSchema.parse(values);
  await db.insert(acordosPoliticos).values({ ...buildValues(data), createdBy: profile.id });

  revalidatePath("/acordos");
  redirect("/acordos");
}

export async function updateAcordo(id: string, values: unknown) {
  const profile = await requireModuleAccess("acordos");
  if (!canWrite(profile.role, "acordos")) {
    throw new Error("Sem permissão para editar acordos políticos.");
  }

  const data = acordoSchema.parse(values);
  await db
    .update(acordosPoliticos)
    .set({ ...buildValues(data), updatedAt: new Date() })
    .where(eq(acordosPoliticos.id, id));

  revalidatePath("/acordos");
  redirect("/acordos");
}

export async function deleteAcordo(id: string) {
  const profile = await requireModuleAccess("acordos");
  if (!canDelete(profile.role, "acordos")) {
    redirect(`/acordos?erro=${encodeURIComponent("Sem permissão para excluir acordos políticos.")}`);
  }

  try {
    await db.delete(acordosPoliticos).where(eq(acordosPoliticos.id, id));
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      redirect(
        `/acordos?erro=${encodeURIComponent(
          "Não é possível excluir: há apoiadores ou contas vinculadas a este acordo.",
        )}`,
      );
    }
    throw error;
  }

  revalidatePath("/acordos");
  redirect("/acordos");
}
