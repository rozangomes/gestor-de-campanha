import Link from "next/link";
import { and, count, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { acordoStatusEnum, acordosPoliticos, liderancas } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ACORDO_STATUS_LABELS } from "./schema";
import { AcordosTable, type AcordoRow } from "./acordos-table";

export default async function AcordosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("acordos");
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status as AcordoRow["status"] | undefined;
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = and(
    q ? or(ilike(acordosPoliticos.municipio, `%${q}%`), ilike(liderancas.nome, `%${q}%`)) : undefined,
    status ? eq(acordosPoliticos.status, status) : undefined,
  );

  const [{ value: totalCount }] = await db
    .select({ value: count() })
    .from(acordosPoliticos)
    .innerJoin(liderancas, eq(liderancas.id, acordosPoliticos.liderancaId))
    .where(whereClause);

  const rows: AcordoRow[] = await db
    .select({
      id: acordosPoliticos.id,
      liderancaNome: liderancas.nome,
      municipio: acordosPoliticos.municipio,
      status: acordosPoliticos.status,
      valorNegociado: acordosPoliticos.valorNegociado,
      votosPrometidos: acordosPoliticos.votosPrometidos,
      apoiadoresPrometidos: acordosPoliticos.apoiadoresPrometidos,
      eventosPrevistos: acordosPoliticos.eventosPrevistos,
      grauInfluencia: liderancas.grauInfluencia,
      votosHistoricos: liderancas.votosHistoricos,
      // Correlação com a tabela externa (acordos_politicos) por nome literal qualificado — ver
      // comentário equivalente em liderancas/page.tsx sobre por que interpolar a coluna Drizzle
      // direto (${acordosPoliticos.id}) gera referência ambígua dentro do subquery.
      apoiadoresCadastrados: sql<number>`(select count(*)::int from apoiadores where apoiadores.acordo_id = acordos_politicos.id)`,
      eventosRealizados: sql<number>`(
        select count(*)::int from evento_liderancas
        inner join eventos on eventos.id = evento_liderancas.evento_id
        where evento_liderancas.lideranca_id = acordos_politicos.lideranca_id and eventos.data <= now()
      )`,
    })
    .from(acordosPoliticos)
    .innerJoin(liderancas, eq(liderancas.id, acordosPoliticos.liderancaId))
    .where(whereClause)
    .orderBy(acordosPoliticos.municipio)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "acordos");
  const podeExcluir = canDelete(profile.role, "acordos");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Acordos Políticos</h1>
          <p className="text-sm text-slate-500">Negociações com lideranças e indicadores de eficiência</p>
        </div>
        {podeEscrever && (
          <Link href="/acordos/novo">
            <Button>Novo acordo</Button>
          </Link>
        )}
      </div>

      <ErrorBanner message={params.erro} />

      <ListFilters basePath="/acordos" searchParams={params} searchPlaceholder="Buscar por liderança ou município...">
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Todos os status</option>
          {acordoStatusEnum.enumValues.map((s) => (
            <option key={s} value={s}>
              {ACORDO_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </ListFilters>

      <AcordosTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/acordos" searchParams={params} />
    </div>
  );
}
