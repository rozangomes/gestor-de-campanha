import Link from "next/link";
import { and, count, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { eventos } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { EventosTable, type EventoRow } from "./eventos-table";

export default async function EventosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("eventos");
  const params = await searchParams;
  const q = params.q?.trim();
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = q
    ? or(ilike(eventos.nome, `%${q}%`), ilike(eventos.municipio, `%${q}%`))
    : undefined;

  const [{ value: totalCount }] = await db.select({ value: count() }).from(eventos).where(and(whereClause));

  const rows: EventoRow[] = await db
    .select({
      id: eventos.id,
      nome: eventos.nome,
      municipio: eventos.municipio,
      data: eventos.data,
      custoPrevisto: eventos.custoPrevisto,
      custoRealizado: eventos.custoRealizado,
      publicoPresente: eventos.publicoPresente,
      apoiadoresCadastradosEvento: eventos.apoiadoresCadastradosEvento,
    })
    .from(eventos)
    .where(and(whereClause))
    .orderBy(eventos.data)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "eventos");
  const podeExcluir = canDelete(profile.role, "eventos");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Eventos</h1>
          <p className="text-sm text-slate-500">Custos previstos e realizados, público e apoiadores por evento</p>
        </div>
        {podeEscrever && (
          <Link href="/eventos/novo">
            <Button>Novo evento</Button>
          </Link>
        )}
      </div>

      <ErrorBanner message={params.erro} />

      <ListFilters basePath="/eventos" searchParams={params} searchPlaceholder="Buscar por nome ou município..." />

      <EventosTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/eventos" searchParams={params} />
    </div>
  );
}
