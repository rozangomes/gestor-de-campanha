import Link from "next/link";
import { and, count, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { estruturaTipoEnum, estruturas, statusContratacaoEnum } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { STATUS_CONTRATACAO_LABELS, TIPO_LABELS } from "./schema";
import { EstruturasTable, type EstruturaRow } from "./estruturas-table";

export default async function EstruturasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("estruturas");
  const params = await searchParams;
  const q = params.q?.trim();
  const tipo = params.tipo as EstruturaRow["tipo"] | undefined;
  const status = params.status as EstruturaRow["status"] | undefined;
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = and(
    q ? or(ilike(estruturas.nomeDescricao, `%${q}%`), ilike(estruturas.municipio, `%${q}%`)) : undefined,
    tipo ? eq(estruturas.tipo, tipo) : undefined,
    status ? eq(estruturas.status, status) : undefined,
  );

  const [{ value: totalCount }] = await db.select({ value: count() }).from(estruturas).where(whereClause);

  const rows: EstruturaRow[] = await db
    .select({
      id: estruturas.id,
      tipo: estruturas.tipo,
      nomeDescricao: estruturas.nomeDescricao,
      municipio: estruturas.municipio,
      bairro: estruturas.bairro,
      responsavel: estruturas.responsavel,
      valor: estruturas.valor,
      tipoValor: estruturas.tipoValor,
      status: estruturas.status,
    })
    .from(estruturas)
    .where(whereClause)
    .orderBy(estruturas.nomeDescricao)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "estruturas");
  const podeExcluir = canDelete(profile.role, "estruturas");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Estruturas</h1>
          <p className="text-sm text-slate-500">Comitês, veículos, som, palco e demais estruturas físicas</p>
        </div>
        {podeEscrever && (
          <Link href="/estruturas/novo">
            <Button>Nova estrutura</Button>
          </Link>
        )}
      </div>

      <ErrorBanner message={params.erro} />

      <ListFilters basePath="/estruturas" searchParams={params} searchPlaceholder="Buscar por nome ou município...">
        <Select name="tipo" defaultValue={params.tipo ?? ""}>
          <option value="">Todos os tipos</option>
          {estruturaTipoEnum.enumValues.map((t) => (
            <option key={t} value={t}>
              {TIPO_LABELS[t]}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Todos os status</option>
          {statusContratacaoEnum.enumValues.map((s) => (
            <option key={s} value={s}>
              {STATUS_CONTRATACAO_LABELS[s]}
            </option>
          ))}
        </Select>
      </ListFilters>

      <EstruturasTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/estruturas" searchParams={params} />
    </div>
  );
}
