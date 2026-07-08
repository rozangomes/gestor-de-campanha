import Link from "next/link";
import { and, count, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { categoriaFinanceiraEnum, contaPagarStatusEnum, contasPagar } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { FinanceiroTabs } from "../financeiro-tabs";
import { CATEGORIA_LABELS, CONTA_PAGAR_STATUS_LABELS } from "./schema";
import { ContasPagarTable, type ContaPagarRow } from "./contas-pagar-table";

export default async function ContasPagarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("financeiro");
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status as ContaPagarRow["status"] | undefined;
  const categoria = params.categoria as ContaPagarRow["categoria"] | undefined;
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = and(
    q ? or(ilike(contasPagar.descricao, `%${q}%`), ilike(contasPagar.fornecedor, `%${q}%`)) : undefined,
    status ? eq(contasPagar.status, status) : undefined,
    categoria ? eq(contasPagar.categoria, categoria) : undefined,
  );

  const [{ value: totalCount }] = await db.select({ value: count() }).from(contasPagar).where(whereClause);

  const rows: ContaPagarRow[] = await db
    .select({
      id: contasPagar.id,
      descricao: contasPagar.descricao,
      fornecedor: contasPagar.fornecedor,
      categoria: contasPagar.categoria,
      valor: contasPagar.valor,
      vencimento: contasPagar.vencimento,
      status: contasPagar.status,
    })
    .from(contasPagar)
    .where(whereClause)
    .orderBy(contasPagar.vencimento)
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

      <FinanceiroTabs active="contas-pagar" />

      <div className="flex items-center justify-between">
        <ErrorBanner message={params.erro} />
        {podeEscrever && (
          <Link href="/financeiro/contas-pagar/novo" className="ml-auto">
            <Button>Nova conta a pagar</Button>
          </Link>
        )}
      </div>

      <ListFilters basePath="/financeiro/contas-pagar" searchParams={params} searchPlaceholder="Buscar por descrição ou fornecedor...">
        <Select name="categoria" defaultValue={params.categoria ?? ""}>
          <option value="">Todas as categorias</option>
          {categoriaFinanceiraEnum.enumValues.map((c) => (
            <option key={c} value={c}>
              {CATEGORIA_LABELS[c]}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Todos os status</option>
          {contaPagarStatusEnum.enumValues.map((s) => (
            <option key={s} value={s}>
              {CONTA_PAGAR_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
      </ListFilters>

      <ContasPagarTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/financeiro/contas-pagar" searchParams={params} />
    </div>
  );
}
