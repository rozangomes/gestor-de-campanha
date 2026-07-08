import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { acordosPoliticos, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ApoiadorForm } from "../apoiador-form";

export default async function NovoApoiadorPage() {
  const profile = await requireModuleAccess("apoiadores");
  if (!canWrite(profile.role, "apoiadores")) {
    redirect("/apoiadores");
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
        <h1 className="text-xl font-semibold text-slate-900">Novo apoiador</h1>
        <p className="text-sm text-slate-500">Cadastrar um novo apoiador da campanha</p>
      </div>
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        <ApoiadorForm liderancasOptions={liderancasOptions} acordosOptions={acordosOptions} />
      </div>
    </div>
  );
}
