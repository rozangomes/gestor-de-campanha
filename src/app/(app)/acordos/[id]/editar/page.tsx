import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { acordosPoliticos, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { AcordoForm } from "../../acordo-form";

export default async function EditarAcordoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("acordos");
  if (!canWrite(profile.role, "acordos")) {
    redirect("/acordos");
  }

  const { id } = await params;
  const [acordo] = await db.select().from(acordosPoliticos).where(eq(acordosPoliticos.id, id)).limit(1);

  if (!acordo) {
    notFound();
  }

  const liderancasOptions = await db
    .select({ id: liderancas.id, nome: liderancas.nome, municipio: liderancas.municipio })
    .from(liderancas)
    .orderBy(liderancas.nome);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar acordo político</h1>
        <p className="text-sm text-slate-500">{acordo.municipio}</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <AcordoForm
          acordoId={acordo.id}
          liderancasOptions={liderancasOptions}
          defaultValues={{
            liderancaId: acordo.liderancaId,
            cpfCnpj: acordo.cpfCnpj ?? "",
            telefone: acordo.telefone ?? "",
            municipio: acordo.municipio,
            bairro: acordo.bairro ?? "",
            partido: acordo.partido ?? "",
            cargoFuncao: acordo.cargoFuncao ?? "",
            responsavelNegociacao: acordo.responsavelNegociacao ?? "",
            valorNegociado: Number(acordo.valorNegociado),
            formaPagamento: acordo.formaPagamento ?? "",
            status: acordo.status,
            votosPrometidos: acordo.votosPrometidos,
            apoiadoresPrometidos: acordo.apoiadoresPrometidos,
            coordenadoresVinculados: acordo.coordenadoresVinculados,
            gruposWhatsapp: acordo.gruposWhatsapp,
            eventosPrevistos: acordo.eventosPrevistos,
            observacoes: acordo.observacoes ?? "",
          }}
        />
      </div>
    </div>
  );
}
