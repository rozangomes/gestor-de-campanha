import Link from "next/link";
import { and, count, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { apoiadorOrigemEnum, apoiadorStatusEnum, apoiadores, liderancas } from "@/db/schema";
import { canDelete, canWrite, requireModuleAccess } from "@/lib/auth/permissions";
import { ListFilters } from "@/components/data/list-filters";
import { Pagination, PAGE_SIZE } from "@/components/data/pagination";
import { ErrorBanner } from "@/components/layout/error-banner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ORIGEM_LABELS, STATUS_LABELS } from "./schema";
import { ApoiadoresTable, type ApoiadorRow } from "./apoiadores-table";

export default async function ApoiadoresPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const profile = await requireModuleAccess("apoiadores");
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status as ApoiadorRow["status"] | undefined;
  const origem = params.origem as ApoiadorRow["origem"] | undefined;
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const whereClause = and(
    q ? or(ilike(apoiadores.nome, `%${q}%`), ilike(apoiadores.municipio, `%${q}%`)) : undefined,
    status ? eq(apoiadores.status, status) : undefined,
    origem ? eq(apoiadores.origem, origem) : undefined,
  );

  const [{ value: totalCount }] = await db
    .select({ value: count() })
    .from(apoiadores)
    .where(whereClause);

  const rows: ApoiadorRow[] = await db
    .select({
      id: apoiadores.id,
      nome: apoiadores.nome,
      telefone: apoiadores.telefone,
      municipio: apoiadores.municipio,
      bairro: apoiadores.bairro,
      liderancaNome: liderancas.nome,
      origem: apoiadores.origem,
      status: apoiadores.status,
      dataCadastro: apoiadores.dataCadastro,
    })
    .from(apoiadores)
    .leftJoin(liderancas, eq(liderancas.id, apoiadores.liderancaId))
    .where(whereClause)
    .orderBy(apoiadores.nome)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  const podeEscrever = canWrite(profile.role, "apoiadores");
  const podeExcluir = canDelete(profile.role, "apoiadores");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Apoiadores</h1>
          <p className="text-sm text-slate-500">Base de apoiadores vinculados a lideranças e acordos</p>
        </div>
        {podeEscrever && (
          <Link href="/apoiadores/novo">
            <Button>Novo apoiador</Button>
          </Link>
        )}
      </div>

      <ErrorBanner message={params.erro} />

      <ListFilters basePath="/apoiadores" searchParams={params} searchPlaceholder="Buscar por nome ou município...">
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Todos os status</option>
          {apoiadorStatusEnum.enumValues.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Select name="origem" defaultValue={params.origem ?? ""}>
          <option value="">Todas as origens</option>
          {apoiadorOrigemEnum.enumValues.map((o) => (
            <option key={o} value={o}>
              {ORIGEM_LABELS[o]}
            </option>
          ))}
        </Select>
      </ListFilters>

      <ApoiadoresTable rows={rows} podeEscrever={podeEscrever} podeExcluir={podeExcluir} />

      <Pagination page={page} totalCount={totalCount} basePath="/apoiadores" searchParams={params} />
    </div>
  );
}
