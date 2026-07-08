import Link from "next/link";
import { and, count, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { liderancas } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { LiderancasTable, type LiderancaRow } from "./liderancas-table";

export default async function LiderancasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("liderancas");
  const params = await searchParams;
  const q = params.q?.trim();
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = q
    ? or(ilike(liderancas.nome, `%${q}%`), ilike(liderancas.municipio, `%${q}%`), ilike(liderancas.bairro, `%${q}%`))
    : undefined;

  const [{ value: totalCount }] = await db
    .select({ value: count() })
    .from(liderancas)
    .where(and(whereClause));

  const rows: LiderancaRow[] = await db
    .select({
      id: liderancas.id,
      nome: liderancas.nome,
      municipio: liderancas.municipio,
      bairro: liderancas.bairro,
      partido: liderancas.partido,
      cargo: liderancas.cargo,
      telefone: liderancas.telefone,
      grauInfluencia: liderancas.grauInfluencia,
      // Correlação com a tabela externa (liderancas) precisa ser por nome literal qualificado:
      // interpolar ${liderancas.id} aqui gera só "id" sem qualificador, que o Postgres resolve
      // para a tabela mais interna do subquery (mesmo nome de coluna), não para a externa.
      apoiadoresVinculados: sql<number>`(select count(*)::int from apoiadores where apoiadores.lideranca_id = liderancas.id)`,
      acordosVinculados: sql<number>`(select count(*)::int from acordos_politicos where acordos_politicos.lideranca_id = liderancas.id)`,
    })
    .from(liderancas)
    .where(and(whereClause))
    .orderBy(liderancas.nome)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "liderancas");
  const podeExcluir = canDelete(profile.role, "liderancas");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Lideranças</h1>
          <p className="text-sm text-slate-500">Cadastro de lideranças da campanha</p>
        </div>
        {podeEscrever && (
          <Link href="/liderancas/novo">
            <Button>Nova liderança</Button>
          </Link>
        )}
      </div>

      <ErrorBanner message={params.erro} />

      <ListFilters basePath="/liderancas" searchParams={params} searchPlaceholder="Buscar por nome, município ou bairro..." />

      <LiderancasTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/liderancas" searchParams={params} />
    </div>
  );
}
