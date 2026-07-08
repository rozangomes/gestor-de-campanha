"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contasPagar } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { contaPagarSchema } from "./schema";

function toNullable(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function buildValues(data: ReturnType<typeof contaPagarSchema.parse>) {
  return {
    descricao: data.descricao,
    fornecedor: toNullable(data.fornecedor),
    categoria: data.categoria,
    centroCusto: toNullable(data.centroCusto),
    municipio: toNullable(data.municipio),
    valor: String(data.valor),
    vencimento: data.vencimento,
    status: data.status,
    formaPagamento: data.formaPagamento ? data.formaPagamento : null,
    comprovanteUrl: toNullable(data.comprovanteUrl),
    vinculoTipo: data.vinculoTipo ? data.vinculoTipo : null,
    vinculoId: toNullable(data.vinculoId),
  };
}

export async function createContaPagar(values: unknown) {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    throw new Error("Sem permissão para cadastrar contas a pagar.");
  }

  const data = contaPagarSchema.parse(values);
  await db.insert(contasPagar).values({ ...buildValues(data), createdBy: profile.id });

  revalidatePath("/financeiro/contas-pagar");
  redirect("/financeiro/contas-pagar");
}

export async function updateContaPagar(id: string, values: unknown) {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    throw new Error("Sem permissão para editar contas a pagar.");
  }

  const data = contaPagarSchema.parse(values);
  await db
    .update(contasPagar)
    .set({ ...buildValues(data), updatedAt: new Date() })
    .where(eq(contasPagar.id, id));

  revalidatePath("/financeiro/contas-pagar");
  redirect("/financeiro/contas-pagar");
}

export async function deleteContaPagar(id: string) {
  const profile = await requireModuleAccess("financeiro");
  if (!canDelete(profile.role, "financeiro")) {
    redirect(`/financeiro/contas-pagar?erro=${encodeURIComponent("Sem permissão para excluir contas a pagar.")}`);
  }

  await db.delete(contasPagar).where(eq(contasPagar.id, id));

  revalidatePath("/financeiro/contas-pagar");
  redirect("/financeiro/contas-pagar");
}
