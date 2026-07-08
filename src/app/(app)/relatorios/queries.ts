import { and, asc, desc, eq, gte, ilike, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  acordosPoliticos,
  apoiadores,
  categoriaFinanceiraEnum,
  contasPagar,
  contasReceber,
  eventos,
  liderancas,
} from "@/db/schema";
import { calcularIndicadoresAcordo, calcularIndicadoresEvento } from "@/lib/indicadores";

// Filtros compartilhados pela tela de Relatórios (PRD, item 9). Nem todo relatório usa todos os
// filtros — cada função abaixo documenta quais aplica. Município/liderança/categoria vazios
// ("") são tratados como "sem filtro".
export interface RelatorioFiltros {
  dataInicio?: string;
  dataFim?: string;
  municipio?: string;
  liderancaId?: string;
  categoria?: (typeof categoriaFinanceiraEnum.enumValues)[number];
}

// --- Fluxo de caixa -----------------------------------------------------------------------
// O schema não guarda "data em que foi pago"/"data em que foi recebido" (só vencimento e
// previsão) — então o fluxo de caixa aqui usa vencimento/previsão como aproximação do mês do
// movimento. Agrupado por mês (respeitando o filtro de período, se houver).
export interface FluxoCaixaRow {
  mes: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

export async function getFluxoCaixa(filtros: RelatorioFiltros): Promise<FluxoCaixaRow[]> {
  const condReceber = and(
    eq(contasReceber.status, "recebido"),
    filtros.dataInicio ? gte(contasReceber.previsaoRecebimento, filtros.dataInicio) : undefined,
    filtros.dataFim ? lte(contasReceber.previsaoRecebimento, filtros.dataFim) : undefined,
  );
  const condPagar = and(
    eq(contasPagar.status, "pago"),
    filtros.dataInicio ? gte(contasPagar.vencimento, filtros.dataInicio) : undefined,
    filtros.dataFim ? lte(contasPagar.vencimento, filtros.dataFim) : undefined,
    filtros.municipio ? ilike(contasPagar.municipio, `%${filtros.municipio}%`) : undefined,
  );

  const [entradas, saidas] = await Promise.all([
    db
      .select({
        mes: sql<string>`to_char(${contasReceber.previsaoRecebimento}, 'YYYY-MM')`,
        total: sql<string>`sum(${contasReceber.valor})`,
      })
      .from(contasReceber)
      .where(condReceber)
      .groupBy(sql`to_char(${contasReceber.previsaoRecebimento}, 'YYYY-MM')`),
    db
      .select({
        mes: sql<string>`to_char(${contasPagar.vencimento}, 'YYYY-MM')`,
        total: sql<string>`sum(${contasPagar.valor})`,
      })
      .from(contasPagar)
      .where(condPagar)
      .groupBy(sql`to_char(${contasPagar.vencimento}, 'YYYY-MM')`),
  ]);

  const meses = new Set([...entradas.map((e) => e.mes), ...saidas.map((s) => s.mes)]);
  const entradasPorMes = new Map(entradas.map((e) => [e.mes, Number(e.total)]));
  const saidasPorMes = new Map(saidas.map((s) => [s.mes, Number(s.total)]));

  return Array.from(meses)
    .sort()
    .map((mes) => {
      const e = entradasPorMes.get(mes) ?? 0;
      const s = saidasPorMes.get(mes) ?? 0;
      return { mes, entradas: e, saidas: s, saldo: e - s };
    });
}

// --- Gastos por dimensão -------------------------------------------------------------------
// "Gasto" = contas a pagar já com status = 'pago'.
export interface GastoAgrupado {
  chave: string;
  valor: number;
}

export async function getGastosPorMunicipio(filtros: RelatorioFiltros): Promise<GastoAgrupado[]> {
  const rows = await db
    .select({ chave: contasPagar.municipio, valor: sql<string>`sum(${contasPagar.valor})` })
    .from(contasPagar)
    .where(
      and(
        eq(contasPagar.status, "pago"),
        filtros.dataInicio ? gte(contasPagar.vencimento, filtros.dataInicio) : undefined,
        filtros.dataFim ? lte(contasPagar.vencimento, filtros.dataFim) : undefined,
        filtros.municipio ? ilike(contasPagar.municipio, `%${filtros.municipio}%`) : undefined,
      ),
    )
    .groupBy(contasPagar.municipio)
    .orderBy(sql`sum(${contasPagar.valor}) desc`);

  return rows.map((r) => ({ chave: r.chave ?? "Não informado", valor: Number(r.valor) }));
}

export async function getGastosPorCategoria(filtros: RelatorioFiltros): Promise<GastoAgrupado[]> {
  const rows = await db
    .select({ chave: contasPagar.categoria, valor: sql<string>`sum(${contasPagar.valor})` })
    .from(contasPagar)
    .where(
      and(
        eq(contasPagar.status, "pago"),
        filtros.dataInicio ? gte(contasPagar.vencimento, filtros.dataInicio) : undefined,
        filtros.dataFim ? lte(contasPagar.vencimento, filtros.dataFim) : undefined,
        filtros.categoria ? eq(contasPagar.categoria, filtros.categoria) : undefined,
      ),
    )
    .groupBy(contasPagar.categoria)
    .orderBy(sql`sum(${contasPagar.valor}) desc`);

  return rows.map((r) => ({ chave: r.chave, valor: Number(r.valor) }));
}

// Gastos por liderança: soma de contas_pagar 'pago' vinculadas (vinculoTipo='acordo') a um
// acordo daquela liderança. Junta via vinculo_id porque o vínculo é polimórfico (sem FK real).
export async function getGastosPorLideranca(filtros: RelatorioFiltros): Promise<GastoAgrupado[]> {
  const rows = await db
    .select({
      chave: liderancas.nome,
      valor: sql<string>`sum(${contasPagar.valor})`,
    })
    .from(contasPagar)
    .innerJoin(acordosPoliticos, eq(acordosPoliticos.id, contasPagar.vinculoId))
    .innerJoin(liderancas, eq(liderancas.id, acordosPoliticos.liderancaId))
    .where(
      and(
        eq(contasPagar.status, "pago"),
        eq(contasPagar.vinculoTipo, "acordo"),
        filtros.dataInicio ? gte(contasPagar.vencimento, filtros.dataInicio) : undefined,
        filtros.dataFim ? lte(contasPagar.vencimento, filtros.dataFim) : undefined,
        filtros.liderancaId ? eq(liderancas.id, filtros.liderancaId) : undefined,
      ),
    )
    .groupBy(liderancas.nome)
    .orderBy(sql`sum(${contasPagar.valor}) desc`);

  return rows.map((r) => ({ chave: r.chave, valor: Number(r.valor) }));
}

// --- Contas vencidas / futuras -------------------------------------------------------------
export interface ContaResumoRow {
  id: string;
  descricao: string;
  municipio: string | null;
  valor: number;
  vencimento: string;
}

export async function getContasVencidas(filtros: RelatorioFiltros): Promise<ContaResumoRow[]> {
  const rows = await db
    .select({
      id: contasPagar.id,
      descricao: contasPagar.descricao,
      municipio: contasPagar.municipio,
      valor: contasPagar.valor,
      vencimento: contasPagar.vencimento,
    })
    .from(contasPagar)
    .where(
      and(
        eq(contasPagar.status, "vencido"),
        filtros.municipio ? ilike(contasPagar.municipio, `%${filtros.municipio}%`) : undefined,
        filtros.categoria ? eq(contasPagar.categoria, filtros.categoria) : undefined,
      ),
    )
    .orderBy(asc(contasPagar.vencimento));

  return rows.map((r) => ({ ...r, valor: Number(r.valor) }));
}

export async function getContasFuturas(filtros: RelatorioFiltros): Promise<ContaResumoRow[]> {
  const hoje = new Date().toISOString().slice(0, 10);
  const rows = await db
    .select({
      id: contasPagar.id,
      descricao: contasPagar.descricao,
      municipio: contasPagar.municipio,
      valor: contasPagar.valor,
      vencimento: contasPagar.vencimento,
    })
    .from(contasPagar)
    .where(
      and(
        eq(contasPagar.status, "aberto"),
        gte(contasPagar.vencimento, hoje),
        filtros.dataFim ? lte(contasPagar.vencimento, filtros.dataFim) : undefined,
        filtros.municipio ? ilike(contasPagar.municipio, `%${filtros.municipio}%`) : undefined,
        filtros.categoria ? eq(contasPagar.categoria, filtros.categoria) : undefined,
      ),
    )
    .orderBy(asc(contasPagar.vencimento));

  return rows.map((r) => ({ ...r, valor: Number(r.valor) }));
}

// --- Ranking de lideranças / custo por apoiador e voto -------------------------------------
export interface AcordoIndicadorRow {
  acordoId: string;
  liderancaNome: string;
  municipio: string;
  custoPorApoiador: number | null;
  custoPorVotoPotencial: number | null;
  percentualEntrega: number;
  indiceEficienciaPolitica: number;
}

export async function getIndicadoresAcordos(filtros: RelatorioFiltros): Promise<AcordoIndicadorRow[]> {
  const rows = await db
    .select({
      id: acordosPoliticos.id,
      liderancaNome: liderancas.nome,
      municipio: acordosPoliticos.municipio,
      valorNegociado: acordosPoliticos.valorNegociado,
      votosPrometidos: acordosPoliticos.votosPrometidos,
      apoiadoresPrometidos: acordosPoliticos.apoiadoresPrometidos,
      eventosPrevistos: acordosPoliticos.eventosPrevistos,
      grauInfluencia: liderancas.grauInfluencia,
      votosHistoricos: liderancas.votosHistoricos,
      apoiadoresCadastrados: sql<number>`(select count(*)::int from apoiadores where apoiadores.acordo_id = acordos_politicos.id)`,
      eventosRealizados: sql<number>`(
        select count(*)::int from evento_liderancas
        inner join eventos on eventos.id = evento_liderancas.evento_id
        where evento_liderancas.lideranca_id = acordos_politicos.lideranca_id and eventos.data <= now()
      )`,
    })
    .from(acordosPoliticos)
    .innerJoin(liderancas, eq(liderancas.id, acordosPoliticos.liderancaId))
    .where(
      and(
        filtros.municipio ? ilike(acordosPoliticos.municipio, `%${filtros.municipio}%`) : undefined,
        filtros.liderancaId ? eq(liderancas.id, filtros.liderancaId) : undefined,
      ),
    );

  return rows
    .map((r) => {
      const indicadores = calcularIndicadoresAcordo({
        valorNegociado: Number(r.valorNegociado),
        apoiadoresCadastrados: r.apoiadoresCadastrados,
        apoiadoresPrometidos: r.apoiadoresPrometidos,
        votosPrometidos: r.votosPrometidos,
        eventosRealizados: r.eventosRealizados,
        eventosPrevistos: r.eventosPrevistos,
        grauInfluencia: r.grauInfluencia,
        votosHistoricos: r.votosHistoricos,
      });
      return {
        acordoId: r.id,
        liderancaNome: r.liderancaNome,
        municipio: r.municipio,
        ...indicadores,
      };
    })
    .sort((a, b) => b.indiceEficienciaPolitica - a.indiceEficienciaPolitica);
}

// --- Eficiência dos eventos ------------------------------------------------------------------
export interface EventoIndicadorRow {
  eventoId: string;
  nome: string;
  municipio: string;
  data: Date;
  custoPorPresenca: number | null;
  custoPorApoiadorCadastrado: number | null;
  diferencaOrcamento: number;
}

export async function getEficienciaEventos(filtros: RelatorioFiltros): Promise<EventoIndicadorRow[]> {
  const rows = await db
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
    .where(
      and(
        filtros.municipio ? ilike(eventos.municipio, `%${filtros.municipio}%`) : undefined,
        filtros.dataInicio ? gte(eventos.data, new Date(filtros.dataInicio)) : undefined,
        filtros.dataFim ? lte(eventos.data, new Date(filtros.dataFim)) : undefined,
      ),
    )
    .orderBy(desc(eventos.data));

  return rows.map((r) => ({
    eventoId: r.id,
    nome: r.nome,
    municipio: r.municipio,
    data: r.data,
    ...calcularIndicadoresEvento({
      custoPrevisto: Number(r.custoPrevisto),
      custoRealizado: Number(r.custoRealizado),
      publicoPresente: r.publicoPresente,
      apoiadoresCadastradosEvento: r.apoiadoresCadastradosEvento,
    }),
  }));
}

// --- Evolução semanal da campanha ------------------------------------------------------------
// Novos apoiadores cadastrados por semana — proxy simples de "evolução da campanha" com os
// dados disponíveis hoje (sem um log de eventos genérico da campanha).
export interface EvolucaoSemanalRow {
  semana: string;
  novosApoiadores: number;
}

export async function getEvolucaoSemanal(filtros: RelatorioFiltros): Promise<EvolucaoSemanalRow[]> {
  const rows = await db
    .select({
      semana: sql<string>`to_char(date_trunc('week', ${apoiadores.dataCadastro}::date), 'YYYY-MM-DD')`,
      total: sql<number>`count(*)::int`,
    })
    .from(apoiadores)
    .where(
      and(
        filtros.dataInicio ? gte(apoiadores.dataCadastro, filtros.dataInicio) : undefined,
        filtros.dataFim ? lte(apoiadores.dataCadastro, filtros.dataFim) : undefined,
        filtros.municipio ? ilike(apoiadores.municipio, `%${filtros.municipio}%`) : undefined,
      ),
    )
    .groupBy(sql`date_trunc('week', ${apoiadores.dataCadastro}::date)`)
    .orderBy(sql`date_trunc('week', ${apoiadores.dataCadastro}::date)`);

  return rows.map((r) => ({ semana: r.semana, novosApoiadores: r.total }));
}

// --- Opções para os selects de filtro ---------------------------------------------------------
export async function getFiltroOptions() {
  const liderancasRows = await db.select({ id: liderancas.id, nome: liderancas.nome }).from(liderancas).orderBy(liderancas.nome);
  return { liderancas: liderancasRows };
}
