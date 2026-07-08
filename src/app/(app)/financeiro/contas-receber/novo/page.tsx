import { redirect } from "next/navigation";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ContaReceberForm } from "../conta-receber-form";

export default async function NovaContaReceberPage() {
  const profile = await requireModuleAccess("financeiro");
  if (!canWrite(profile.role, "financeiro")) {
    redirect("/financeiro/contas-receber");
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Nova conta a receber</h1>
        <p className="text-sm text-slate-500">Registrar um novo recebimento previsto</p>
      </div>
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        <ContaReceberForm />
      </div>
    </div>
  );
}
