import { redirect } from "next/navigation";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { EstruturaForm } from "../estrutura-form";

export default async function NovaEstruturaPage() {
  const profile = await requireModuleAccess("estruturas");
  if (!canWrite(profile.role, "estruturas")) {
    redirect("/estruturas");
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Nova estrutura</h1>
        <p className="text-sm text-slate-500">Cadastrar uma nova estrutura da campanha</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <EstruturaForm />
      </div>
    </div>
  );
}
