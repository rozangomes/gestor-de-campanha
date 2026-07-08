import Link from "next/link";
import { and, count, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { contaReceberStatusEnum, contasReceber } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { FinanceiroTabs } from "../financeiro-tabs";
import { CONTA_RECEBER_STATUS_LABELS } from "./schema";
import { ContasReceberTable, type ContaReceberRow } from "./contas-receber-table";

export default async function ContasReceberPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("financeiro");
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status as ContaReceberRow["status"] | undefined;
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = and(
    q ? ilike(contasReceber.descricao, `%${q}%`) : undefined,
    status ? eq(contasReceber.status, status) : undefined,
  );

  const [{ value: totalCount }] = await db.select({ value: count() }).from(contasReceber).where(whereClause);

  const rows: ContaReceberRow[] = await db
    .select({
      id: contasReceber.id,
      descricao: contasReceber.descricao,
      origem: contasReceber.origem,
      valor: contasReceber.valor,
      previsaoRecebimento: contasReceber.previsaoRecebimento,
      status: contasReceber.status,
    })
    .from(contasReceber)
    .where(whereClause)
    .orderBy(contasReceber.previsaoRecebimento)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "financeiro");
  const podeExcluir = canDelete(profile.role, "financeiro");

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Financeiro</h1>
        <p className="text-sm text-slate-500">Contas a pagar e a receber da campanha</p>
      </div>

      <FinanceiroTabs active="contas-receber" />

      <div className="flex items-center justify-between">
        <ErrorBanner message={params.erro} />
        {podeEscrever && (
          <Link href="/financeiro/contas-receber/novo" className="ml-auto">
            <Button>Nova conta a receber</Button>
          </Link>
        )}
      </div>

      <ListFilters basePath="/financeiro/contas-receber" searchParams={params} searchPlaceholder="Buscar por descrição...">
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Todos os status</option>
          {contaReceberStatusEnum.enumValues.map((s) => (
            <option key={s} value={s}>
              {CONTA_RECEBER_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </ListFilters>

      <ContasReceberTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/financeiro/contas-receber" searchParams={params} />
    </div>
  );
}
