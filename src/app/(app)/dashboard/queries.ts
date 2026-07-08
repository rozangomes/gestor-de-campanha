import { and, count, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { acordosPoliticos, apoiadores, contasPagar, contasReceber, liderancas } from "@/db/schema";
import {
  calcularCustoPorApoiador,
  calcularCustoPorVotoPotencial,
  calcularIndicadoresAcordo,
} from "@/lib/indicadores";

// Definições dos indicadores do dashboard (PRD, item 1). Não existe uma única forma "correta" de
// calcular saldo/comprometido/etc — são escolhas de produto, documentadas aqui para dar pra
// ajustar depois sem precisar recalcular tudo do zero.
//
//   Saldo disponível        = total arrecadado (recebido) - total pago
//   Total arrecadado        = soma de contas_receber com status = 'recebido'
//   Total comprometido      = soma de contas_pagar com status 'aberto' ou 'vencido' (ainda não pago)
//   Contas a pagar (7 dias) = soma de contas_pagar 'aberto' vencendo entre hoje e hoje+7
//   Contas vencidas         = soma de contas_pagar com status = 'vencido'
//   Contas a receber        = soma de contas_receber com status = 'previsto' (ainda não recebido)
//   Custo médio por apoiador/voto = valor negociado total dos acordos / apoiadores cadastrados
//                                   (via acordo) ou votos prometidos totais
//   Municípios ativos       = municípios distintos com pelo menos um acordo político 'ativo'

export interface DashboardSummary {
  saldoDisponivel: number;
  totalArrecadado: number;
  totalComprometido: number;
  contasAPagar7Dias: number;
  contasVencidas: number;
  contasAReceber: number;
  totalAcordos: number;
  totalApoiadores: number;
  totalLiderancas: number;
  custoMedioPorApoiador: number | null;
  custoMedioPorVotoPotencial: number | null;
  municipiosAtivos: number;
}

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const hoje = toDateOnly(new Date());
  const em7Dias = toDateOnly(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

  const [
    [{ totalArrecadado }],
    [{ totalPago }],
    [{ totalComprometido }],
    [{ contasAPagar7Dias }],
    [{ contasVencidas }],
    [{ contasAReceber }],
    [{ totalAcordos }],
    [{ totalApoiadores }],
    [{ totalLiderancas }],
    [{ apoiadoresViaAcordo }],
    [{ valorNegociadoTotal, votosPrometidosTotal }],
    [{ municipiosAtivos }],
  ] = await Promise.all([
    db
      .select({ totalArrecadado: sql<string>`coalesce(sum(${contasReceber.valor}), 0)` })
      .from(contasReceber)
      .where(eq(contasReceber.status, "recebido")),
    db
      .select({ totalPago: sql<string>`coalesce(sum(${contasPagar.valor}), 0)` })
      .from(contasPagar)
      .where(eq(contasPagar.status, "pago")),
    db
      .select({ totalComprometido: sql<string>`coalesce(sum(${contasPagar.valor}), 0)` })
      .from(contasPagar)
      .where(inArray(contasPagar.status, ["aberto", "vencido"])),
    db
      .select({ contasAPagar7Dias: sql<string>`coalesce(sum(${contasPagar.valor}), 0)` })
      .from(contasPagar)
      .where(
        and(
          eq(contasPagar.status, "aberto"),
          gte(contasPagar.vencimento, hoje),
          lte(contasPagar.vencimento, em7Dias),
        ),
      ),
    db
      .select({ contasVencidas: sql<string>`coalesce(sum(${contasPagar.valor}), 0)` })
      .from(contasPagar)
      .where(eq(contasPagar.status, "vencido")),
    db
      .select({ contasAReceber: sql<string>`coalesce(sum(${contasReceber.valor}), 0)` })
      .from(contasReceber)
      .where(eq(contasReceber.status, "previsto")),
    db.select({ totalAcordos: count() }).from(acordosPoliticos),
    db.select({ totalApoiadores: count() }).from(apoiadores),
    db.select({ totalLiderancas: count() }).from(liderancas),
    db.select({ apoiadoresViaAcordo: count() }).from(apoiadores).where(isNotNull(apoiadores.acordoId)),
    db
      .select({
        valorNegociadoTotal: sql<string>`coalesce(sum(${acordosPoliticos.valorNegociado}), 0)`,
        votosPrometidosTotal: sql<string>`coalesce(sum(${acordosPoliticos.votosPrometidos}), 0)`,
      })
      .from(acordosPoliticos),
    db
      .select({ municipiosAtivos: sql<number>`count(distinct ${acordosPoliticos.municipio})::int` })
      .from(acordosPoliticos)
      .where(eq(acordosPoliticos.status, "ativo")),
  ]);

  return {
    saldoDisponivel: Number(totalArrecadado) - Number(totalPago),
    totalArrecadado: Number(totalArrecadado),
    totalComprometido: Number(totalComprometido),
    contasAPagar7Dias: Number(contasAPagar7Dias),
    contasVencidas: Number(contasVencidas),
    contasAReceber: Number(contasAReceber),
    totalAcordos,
    totalApoiadores,
    totalLiderancas,
    custoMedioPorApoiador: calcularCustoPorApoiador(Number(valorNegociadoTotal), apoiadoresViaAcordo),
    custoMedioPorVotoPotencial: calcularCustoPorVotoPotencial(
      Number(valorNegociadoTotal),
      Number(votosPrometidosTotal),
    ),
    municipiosAtivos,
  };
}

export interface GastoAgrupado {
  chave: string;
  valor: number;
}

// "Gasto" = contas a pagar já efetivamente pagas (status = 'pago'), não o total comprometido.
export async function getGastosPorCategoria(): Promise<GastoAgrupado[]> {
  const rows = await db
    .select({ chave: contasPagar.categoria, valor: sql<string>`sum(${contasPagar.valor})` })
    .from(contasPagar)
    .where(eq(contasPagar.status, "pago"))
    .groupBy(contasPagar.categoria)
    .orderBy(sql`sum(${contasPagar.valor}) desc`);

  return rows.map((r) => ({ chave: r.chave, valor: Number(r.valor) }));
}

export async function getGastosPorMunicipio(): Promise<GastoAgrupado[]> {
  const rows = await db
    .select({ chave: contasPagar.municipio, valor: sql<string>`sum(${contasPagar.valor})` })
    .from(contasPagar)
    .where(and(eq(contasPagar.status, "pago"), isNotNull(contasPagar.municipio)))
    .groupBy(contasPagar.municipio)
    .orderBy(sql`sum(${contasPagar.valor}) desc`);

  return rows.map((r) => ({ chave: r.chave ?? "Não informado", valor: Number(r.valor) }));
}

export interface RankingLiderancaRow {
  liderancaId: string;
  nome: string;
  municipio: string;
  indiceEficienciaPolitica: number;
}

// Agrega todos os acordos de uma liderança antes de calcular o índice — uma liderança pode ter
// mais de um acordo (ou nenhum, e nesse caso fica de fora do ranking).
export async function getRankingLiderancas(limite = 5): Promise<RankingLiderancaRow[]> {
  const liderancasRows = await db
    .select({
      id: liderancas.id,
      nome: liderancas.nome,
      municipio: liderancas.municipio,
      grauInfluencia: liderancas.grauInfluencia,
      votosHistoricos: liderancas.votosHistoricos,
      valorNegociado: sql<string>`coalesce((select sum(${acordosPoliticos.valorNegociado}) from ${acordosPoliticos} where ${acordosPoliticos.liderancaId} = liderancas.id), 0)`,
      apoiadoresPrometidos: sql<number>`coalesce((select sum(${acordosPoliticos.apoiadoresPrometidos}) from ${acordosPoliticos} where ${acordosPoliticos.liderancaId} = liderancas.id), 0)::int`,
      votosPrometidos: sql<number>`coalesce((select sum(${acordosPoliticos.votosPrometidos}) from ${acordosPoliticos} where ${acordosPoliticos.liderancaId} = liderancas.id), 0)::int`,
      eventosPrevistos: sql<number>`coalesce((select sum(${acordosPoliticos.eventosPrevistos}) from ${acordosPoliticos} where ${acordosPoliticos.liderancaId} = liderancas.id), 0)::int`,
      apoiadoresCadastrados: sql<number>`(select count(*)::int from apoiadores where apoiadores.lideranca_id = liderancas.id)`,
      eventosRealizados: sql<number>`(
        select count(*)::int from evento_liderancas
        inner join eventos on eventos.id = evento_liderancas.evento_id
        where evento_liderancas.lideranca_id = liderancas.id and eventos.data <= now()
      )`,
      totalAcordos: sql<number>`(select count(*)::int from ${acordosPoliticos} where ${acordosPoliticos.liderancaId} = liderancas.id)`,
    })
    .from(liderancas);

  return liderancasRows
    .filter((l) => l.totalAcordos > 0)
    .map((l) => {
      const { indiceEficienciaPolitica } = calcularIndicadoresAcordo({
        valorNegociado: Number(l.valorNegociado),
        apoiadoresCadastrados: l.apoiadoresCadastrados,
        apoiadoresPrometidos: l.apoiadoresPrometidos,
        votosPrometidos: l.votosPrometidos,
        eventosRealizados: l.eventosRealizados,
        eventosPrevistos: l.eventosPrevistos,
        grauInfluencia: l.grauInfluencia,
        votosHistoricos: l.votosHistoricos,
      });
      return {
        liderancaId: l.id,
        nome: l.nome,
        municipio: l.municipio,
        indiceEficienciaPolitica,
      };
    })
    .sort((a, b) => b.indiceEficienciaPolitica - a.indiceEficienciaPolitica)
    .slice(0, limite);
}
