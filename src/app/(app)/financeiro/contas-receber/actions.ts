"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contasReceber } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { contaReceberSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof contaReceberSchema.parse>) {
  return {
    descricao: data.descricao,
    origem: data.origem,
    valor: String(data.valor),
    previsaoRecebimento: data.previsaoRecebimento,
    status: data.status,
    comprovanteUrl: toNullable(data.comprovanteUrl),
  };
}

export async function createContaReceber(values: unknown) {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    throw new Error("Sem permissão para cadastrar contas a receber.");
  }

  const data = contaReceberSchema.parse(values);
  await db.insert(contasReceber).values({ ...buildValues(data), createdBy: profile.id });

  revalidatePath("/financeiro/contas-receber");
  redirect("/financeiro/contas-receber");
}

export async function updateContaReceber(id: string, values: unknown) {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    throw new Error("Sem permissão para editar contas a receber.");
  }

  const data = contaReceberSchema.parse(values);
  await db
    .update(contasReceber)
    .set({ ...buildValues(data), updatedAt: new Date() })
    .where(eq(contasReceber.id, id));

  revalidatePath("/financeiro/contas-receber");
  redirect("/financeiro/contas-receber");
}

export async function deleteContaReceber(id: string) {
  const profile = await requireModuleAccess("financeiro");
  if (!canDelete(profile.role, "financeiro")) {
    redirect(
      `/financeiro/contas-receber?erro=${encodeURIComponent("Sem permissão para excluir contas a receber.")}`,
    );
  }

  await db.delete(contasReceber).where(eq(contasReceber.id, id));

  revalidatePath("/financeiro/contas-receber");
  redirect("/financeiro/contas-receber");
}
