import { redirect } from "next/navigation";
import { db } from "@/db";
import { equipes, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { EquipeForm } from "../equipe-form";

export default async function NovaEquipePage() {
  const profile = await requireModuleAccess("equipes");
  if (!canWrite(profile.role, "equipes")) {
    redirect("/equipes");
  }

  const [supervisorOptions, liderancasOptions] = await Promise.all([
    db.select({ id: equipes.id, nome: equipes.nome }).from(equipes).orderBy(equipes.nome),
    db.select({ id: liderancas.id, nome: liderancas.nome }).from(liderancas).orderBy(liderancas.nome),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Nova contratação de equipe</h1>
        <p className="text-sm text-slate-500">Cadastrar um novo membro de equipe</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <EquipeForm supervisorOptions={supervisorOptions} liderancasOptions={liderancasOptions} />
      </div>
    </div>
  );
}
