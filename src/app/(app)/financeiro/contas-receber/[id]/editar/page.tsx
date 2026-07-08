import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { contasReceber } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ContaReceberForm } from "../../conta-receber-form";

export default async function EditarContaReceberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    redirect("/financeiro/contas-receber");
  }

  const { id } = await params;
  const [contaReceber] = await db.select().from(contasReceber).where(eq(contasReceber.id, id)).limit(1);

  if (!contaReceber) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar conta a receber</h1>
        <p className="text-sm text-slate-500">{contaReceber.descricao}</p>
      </div>
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        <ContaReceberForm
          contaReceberId={contaReceber.id}
          defaultValues={{
            descricao: contaReceber.descricao,
            origem: contaReceber.origem,
            valor: Number(contaReceber.valor),
            previsaoRecebimento: contaReceber.previsaoRecebimento,
            status: contaReceber.status,
            comprovanteUrl: contaReceber.comprovanteUrl ?? "",
          }}
        />
      </div>
    </div>
  );
}
