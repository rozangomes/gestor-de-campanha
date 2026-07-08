import { redirect } from "next/navigation";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ContaPagarForm } from "../conta-pagar-form";
import { getVinculoOptions } from "../vinculo-options";

export default async function NovaContaPagarPage() {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    redirect("/financeiro/contas-pagar");
  }

  const vinculoOptions = await getVinculoOptions();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Nova conta a pagar</h1>
        <p className="text-sm text-slate-500">Registrar um novo lançamento financeiro</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <ContaPagarForm vinculoOptions={vinculoOptions} />
      </div>
    </div>
  );
}
