import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contasPagar } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ContaPagarForm } from "../../conta-pagar-form";
import { getVinculoOptions } from "../../vinculo-options";

export default async function EditarContaPagarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    redirect("/financeiro/contas-pagar");
  }

  const { id } = await params;
  const [contaPagar] = await db.select().from(contasPagar).where(eq(contasPagar.id, id)).limit(1);

  if (!contaPagar) {
    notFound();
  }

  const vinculoOptions = await getVinculoOptions();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar conta a pagar</h1>
        <p className="text-sm text-slate-500">{contaPagar.descricao}</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <ContaPagarForm
          contaPagarId={contaPagar.id}
          vinculoOptions={vinculoOptions}
          defaultValues={{
            descricao: contaPagar.descricao,
            fornecedor: contaPagar.fornecedor ?? "",
            categoria: contaPagar.categoria,
            centroCusto: contaPagar.centroCusto ?? "",
            municipio: contaPagar.municipio ?? "",
            valor: Number(contaPagar.valor),
            vencimento: contaPagar.vencimento,
            status: contaPagar.status,
            formaPagamento: contaPagar.formaPagamento ?? "",
            comprovanteUrl: contaPagar.comprovanteUrl ?? "",
            vinculoTipo: contaPagar.vinculoTipo ?? "",
            vinculoId: contaPagar.vinculoId ?? "",
          }}
        />
      </div>
    </div>
  );
}
