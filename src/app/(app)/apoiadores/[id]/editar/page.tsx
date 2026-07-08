import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { acordosPoliticos, apoiadores, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ApoiadorForm } from "../../apoiador-form";

export default async function EditarApoiadorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("apoiadores");
  if (!canWrite(profile.role, "apoiadores")) {
    redirect("/apoiadores");
  }

  const { id } = await params;
  const [apoiador] = await db.select().from(apoiadores).where(eq(apoiadores.id, id)).limit(1);

  if (!apoiador) {
    notFound();
  }

  const [liderancasOptions, acordosOptions] = await Promise.all([
    db.select({ id: liderancas.id, nome: liderancas.nome }).from(liderancas).orderBy(liderancas.nome),
    db
      .select({
        id: acordosPoliticos.id,
        liderancaNome: liderancas.nome,
        municipio: acordosPoliticos.municipio,
      })
      .from(acordosPoliticos)
      .innerJoin(liderancas, eq(liderancas.id, acordosPoliticos.liderancaId))
      .orderBy(liderancas.nome),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar apoiador</h1>
        <p className="text-sm text-slate-500">{apoiador.nome}</p>
      </div>
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        <ApoiadorForm
          apoiadorId={apoiador.id}
          liderancasOptions={liderancasOptions}
          acordosOptions={acordosOptions}
          defaultValues={{
            nome: apoiador.nome,
            telefone: apoiador.telefone ?? "",
            municipio: apoiador.municipio,
            bairro: apoiador.bairro ?? "",
            liderancaId: apoiador.liderancaId ?? "",
            acordoId: apoiador.acordoId ?? "",
            origem: apoiador.origem,
            status: apoiador.status,
            dataCadastro: apoiador.dataCadastro,
            observacoes: apoiador.observacoes ?? "",
          }}
        />
      </div>
    </div>
  );
}
