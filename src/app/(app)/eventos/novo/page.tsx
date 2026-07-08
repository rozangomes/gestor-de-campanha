import { redirect } from "next/navigation";
import { db } from "@/db";
import { estruturas, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { EventoForm } from "../evento-form";

export default async function NovoEventoPage() {
  const profile = await requireModuleAccess("eventos");
  if (!canWrite(profile.role, "eventos")) {
    redirect("/eventos");
  }

  const [estruturasOptions, liderancasOptions] = await Promise.all([
    db.select({ id: estruturas.id, nomeDescricao: estruturas.nomeDescricao }).from(estruturas).orderBy(estruturas.nomeDescricao),
    db.select({ id: liderancas.id, nome: liderancas.nome }).from(liderancas).orderBy(liderancas.nome),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Novo evento</h1>
        <p className="text-sm text-slate-500">Cadastrar um novo evento da campanha</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <EventoForm estruturasOptions={estruturasOptions} liderancasOptions={liderancasOptions} />
      </div>
    </div>
  );
}
