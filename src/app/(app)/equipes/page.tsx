import Link from "next/link";
import { alias } from "drizzle-orm/pg-core";
import { and, count, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { equipeFuncaoEnum, equipes, liderancas, statusContratacaoEnum } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { FUNCAO_LABELS, STATUS_CONTRATACAO_LABELS } from "./schema";
import { EquipesTable, type EquipeRow } from "./equipes-table";

const supervisores = alias(equipes, "supervisores");

export default async function EquipesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("equipes");
  const params = await searchParams;
  const q = params.q?.trim();
  const funcao = params.funcao as EquipeRow["funcao"] | undefined;
  const status = params.status as EquipeRow["status"] | undefined;
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = and(
    q ? or(ilike(equipes.nome, `%${q}%`), ilike(equipes.municipio, `%${q}%`)) : undefined,
    funcao ? eq(equipes.funcao, funcao) : undefined,
    status ? eq(equipes.status, status) : undefined,
  );

  const [{ value: totalCount }] = await db.select({ value: count() }).from(equipes).where(whereClause);

  const rows: EquipeRow[] = await db
    .select({
      id: equipes.id,
      nome: equipes.nome,
      funcao: equipes.funcao,
      municipio: equipes.municipio,
      supervisorNome: supervisores.nome,
      liderancaNome: liderancas.nome,
      valorContratado: equipes.valorContratado,
      status: equipes.status,
    })
    .from(equipes)
    .leftJoin(supervisores, eq(supervisores.id, equipes.supervisorId))
    .leftJoin(liderancas, eq(liderancas.id, equipes.liderancaId))
    .where(whereClause)
    .orderBy(equipes.nome)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "equipes");
  const podeExcluir = canDelete(profile.role, "equipes");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Equipes</h1>
          <p className="text-sm text-slate-500">Contratação de equipe: função, valor e pagamento</p>
        </div>
        {podeEscrever && (
          <Link href="/equipes/novo">
            <Button>Nova contratação</Button>
          </Link>
        )}
      </div>

      <ErrorBanner message={params.erro} />

      <ListFilters basePath="/equipes" searchParams={params} searchPlaceholder="Buscar por nome ou município...">
        <Select name="funcao" defaultValue={params.funcao ?? ""}>
          <option value="">Todas as funções</option>
          {equipeFuncaoEnum.enumValues.map((f) => (
            <option key={f} value={f}>
              {FUNCAO_LABELS[f]}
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

      <EquipesTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/equipes" searchParams={params} />
    </div>
  );
}
