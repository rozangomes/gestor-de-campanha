import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { estruturas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { EstruturaForm } from "../../estrutura-form";

export default async function EditarEstruturaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("estruturas");
  if (!canWrite(profile.role, "estruturas")) {
    redirect("/estruturas");
  }

  const { id } = await params;
  const [estrutura] = await db.select().from(estruturas).where(eq(estruturas.id, id)).limit(1);

  if (!estrutura) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar estrutura</h1>
        <p className="text-sm text-slate-500">{estrutura.nomeDescricao}</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <EstruturaForm
          estruturaId={estrutura.id}
          defaultValues={{
            tipo: estrutura.tipo,
            nomeDescricao: estrutura.nomeDescricao,
            municipio: estrutura.municipio,
            bairro: estrutura.bairro ?? "",
            responsavel: estrutura.responsavel ?? "",
            valor: Number(estrutura.valor),
            tipoValor: estrutura.tipoValor,
            dataInicio: estrutura.dataInicio ?? "",
            dataFim: estrutura.dataFim ?? "",
            status: estrutura.status,
            observacoes: estrutura.observacoes ?? "",
          }}
        />
      </div>
    </div>
  );
}
