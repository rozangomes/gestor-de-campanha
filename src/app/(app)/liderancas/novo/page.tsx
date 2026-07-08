import { redirect } from "next/navigation";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { LiderancaForm } from "../lideranca-form";

export default async function NovaLiderancaPage() {
  const profile = await requireModuleAccess("liderancas");
  if (!canWrite(profile.role, "liderancas")) {
    redirect("/liderancas");
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Nova liderança</h1>
        <p className="text-sm text-slate-500">Cadastrar uma nova liderança política</p>
      </div>
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6">
        <LiderancaForm />
      </div>
    </div>
  );
}
