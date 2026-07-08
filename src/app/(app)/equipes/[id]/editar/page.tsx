import { notFound, redirect } from "next/navigation";
import { eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { equipes, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { EquipeForm } from "../../equipe-form";

export default async function EditarEquipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("equipes");
  if (!canWrite(profile.role, "equipes")) {
    redirect("/equipes");
  }

  const { id } = await params;
  const [equipe] = await db.select().from(equipes).where(eq(equipes.id, id)).limit(1);

  if (!equipe) {
    notFound();
  }

  const [supervisorOptions, liderancasOptions] = await Promise.all([
    db
      .select({ id: equipes.id, nome: equipes.nome })
      .from(equipes)
      .where(ne(equipes.id, id))
      .orderBy(equipes.nome),
    db.select({ id: liderancas.id, nome: liderancas.nome }).from(liderancas).orderBy(liderancas.nome),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar contratação de equipe</h1>
        <p className="text-sm text-slate-500">{equipe.nome}</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <EquipeForm
          equipeId={equipe.id}
          supervisorOptions={supervisorOptions}
          liderancasOptions={liderancasOptions}
          defaultValues={{
            nome: equipe.nome,
            cpf: equipe.cpf ?? "",
            telefone: equipe.telefone ?? "",
            funcao: equipe.funcao,
            municipio: equipe.municipio,
            supervisorId: equipe.supervisorId ?? "",
            liderancaId: equipe.liderancaId ?? "",
            valorContratado: Number(equipe.valorContratado),
            formaPagamento: equipe.formaPagamento ?? "",
            pix: equipe.pix ?? "",
            status: equipe.status,
            contratoUrl: equipe.contratoUrl ?? "",
            observacoes: equipe.observacoes ?? "",
          }}
        />
      </div>
    </div>
  );
}
