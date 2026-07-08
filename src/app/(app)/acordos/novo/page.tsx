import { redirect } from "next/navigation";
import { db } from "@/db";
import { liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { AcordoForm } from "../acordo-form";

export default async function NovoAcordoPage() {
  const profile = await requireModuleAccess("acordos");
  if (!canWrite(profile.role, "acordos")) {
    redirect("/acordos");
  }

  const liderancasOptions = await db
    .select({ id: liderancas.id, nome: liderancas.nome, municipio: liderancas.municipio })
    .from(liderancas)
    .orderBy(liderancas.nome);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Novo acordo político</h1>
        <p className="text-sm text-slate-500">Registrar uma nova negociação com liderança</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <AcordoForm liderancasOptions={liderancasOptions} />
      </div>
    </div>
  );
}
