import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { LiderancaForm } from "../../lideranca-form";

export default async function EditarLiderancaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("liderancas");
  if (!canWrite(profile.role, "liderancas")) {
    redirect("/liderancas");
  }

  const { id } = await params;
  const [lideranca] = await db.select().from(liderancas).where(eq(liderancas.id, id)).limit(1);

  if (!lideranca) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar liderança</h1>
        <p className="text-sm text-slate-500">{lideranca.nome}</p>
      </div>
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        <LiderancaForm
          liderancaId={lideranca.id}
          defaultValues={{
            nome: lideranca.nome,
            fotoUrl: lideranca.fotoUrl ?? "",
            municipio: lideranca.municipio,
            bairro: lideranca.bairro ?? "",
            telefone: lideranca.telefone ?? "",
            partido: lideranca.partido ?? "",
            cargo: lideranca.cargo ?? "",
            grauInfluencia: lideranca.grauInfluencia,
            votosHistoricos: lideranca.votosHistoricos,
            observacoes: lideranca.observacoes ?? "",
          }}
        />
      </div>
    </div>
  );
}
