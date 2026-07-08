import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { estruturas, eventoLiderancas, eventos, liderancas } from "@/db/schema";
import { canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { toDateTimeLocalValue } from "@/lib/utils";
import { EventoForm } from "../../evento-form";

export default async function EditarEventoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await requireModuleAccess("eventos");
  if (!canWrite(profile.role, "eventos")) {
    redirect("/eventos");
  }

  const { id } = await params;
  const [evento] = await db.select().from(eventos).where(eq(eventos.id, id)).limit(1);

  if (!evento) {
    notFound();
  }

  const [estruturasOptions, liderancasOptions, liderancasPresentes] = await Promise.all([
    db.select({ id: estruturas.id, nomeDescricao: estruturas.nomeDescricao }).from(estruturas).orderBy(estruturas.nomeDescricao),
    db.select({ id: liderancas.id, nome: liderancas.nome }).from(liderancas).orderBy(liderancas.nome),
    db
      .select({ liderancaId: eventoLiderancas.liderancaId })
      .from(eventoLiderancas)
      .where(eq(eventoLiderancas.eventoId, id)),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Editar evento</h1>
        <p className="text-sm text-slate-500">{evento.nome}</p>
      </div>
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6">
        <EventoForm
          eventoId={evento.id}
          estruturasOptions={estruturasOptions}
          liderancasOptions={liderancasOptions}
          defaultValues={{
            nome: evento.nome,
            municipio: evento.municipio,
            bairro: evento.bairro ?? "",
            data: toDateTimeLocalValue(evento.data),
            responsavel: evento.responsavel ?? "",
            estruturaId: evento.estruturaId ?? "",
            custoPrevisto: Number(evento.custoPrevisto),
            custoRealizado: Number(evento.custoRealizado),
            publicoEstimado: evento.publicoEstimado,
            publicoPresente: evento.publicoPresente,
            apoiadoresCadastradosEvento: evento.apoiadoresCadastradosEvento,
            observacoes: evento.observacoes ?? "",
            liderancasIds: liderancasPresentes.map((l) => l.liderancaId),
          }}
        />
      </div>
    </div>
  );
}
