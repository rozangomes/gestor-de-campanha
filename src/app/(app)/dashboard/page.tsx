import {
  Wallet,
  TrendingUp,
  TrendingDown,
  CalendarClock,
  AlertTriangle,
  ArrowDownToLine,
  Handshake,
  UserPlus,
  Users,
  Coins,
  Target,
  MapPin,
} from "lucide-react";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { GastosBarChart } from "@/components/dashboard/gastos-bar-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { CATEGORIA_LABELS } from "../financeiro/contas-pagar/schema";
import { getDashboardSummary, getGastosPorCategoria, getGastosPorMunicipio, getRankingLiderancas } from "./queries";

export default async function DashboardPage() {
  const [resumo, gastosPorCategoria, gastosPorMunicipio, rankingLiderancas] = await Promise.all([
    getDashboardSummary(),
    getGastosPorCategoria(),
    getGastosPorMunicipio(),
    getRankingLiderancas(5),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Visão geral da campanha</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <SummaryCard label="Saldo disponível" value={formatCurrency(resumo.saldoDisponivel)} icon={Wallet} />
        <SummaryCard
          label="Total arrecadado"
          value={formatCurrency(resumo.totalArrecadado)}
          icon={TrendingUp}
          tone="positive"
        />
        <SummaryCard
          label="Total comprometido"
          value={formatCurrency(resumo.totalComprometido)}
          icon={TrendingDown}
          tone="negative"
        />
        <SummaryCard
          label="Contas a pagar (7 dias)"
          value={formatCurrency(resumo.contasAPagar7Dias)}
          icon={CalendarClock}
          tone="warning"
        />
        <SummaryCard
          label="Contas vencidas"
          value={formatCurrency(resumo.contasVencidas)}
          icon={AlertTriangle}
          tone="negative"
        />
        <SummaryCard label="Contas a receber" value={formatCurrency(resumo.contasAReceber)} icon={ArrowDownToLine} />
        <SummaryCard label="Acordos políticos" value={String(resumo.totalAcordos)} icon={Handshake} />
        <SummaryCard label="Apoiadores cadastrados" value={String(resumo.totalApoiadores)} icon={UserPlus} />
        <SummaryCard label="Lideranças" value={String(resumo.totalLiderancas)} icon={Users} />
        <SummaryCard
          label="Custo médio por apoiador"
          value={resumo.custoMedioPorApoiador === null ? "—" : formatCurrency(resumo.custoMedioPorApoiador)}
          icon={Coins}
        />
        <SummaryCard
          label="Custo médio por voto potencial"
          value={resumo.custoMedioPorVotoPotencial === null ? "—" : formatCurrency(resumo.custoMedioPorVotoPotencial)}
          icon={Target}
        />
        <SummaryCard label="Municípios ativos" value={String(resumo.municipiosAtivos)} icon={MapPin} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Gastos por categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <GastosBarChart
              data={gastosPorCategoria.map((g) => ({
                chave: CATEGORIA_LABELS[g.chave as keyof typeof CATEGORIA_LABELS] ?? g.chave,
                valor: g.valor,
              }))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Gastos por município</CardTitle>
          </CardHeader>
          <CardContent>
            <GastosBarChart data={gastosPorMunicipio} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ranking de lideranças por eficiência</CardTitle>
          </CardHeader>
          <CardContent>
            {rankingLiderancas.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-slate-400">
                Nenhuma liderança com acordo cadastrado ainda.
              </div>
            ) : (
              <ol className="flex flex-col gap-2">
                {rankingLiderancas.map((l, i) => (
                  <li key={l.liderancaId} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm">
                    <span className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                        {i + 1}
                      </span>
                      {l.nome} <span className="text-slate-400">· {l.municipio}</span>
                    </span>
                    <span className="font-semibold text-slate-900">{l.indiceEficienciaPolitica}/100</span>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Alertas financeiros e políticos</CardTitle>
          </CardHeader>
          <CardContent className="flex h-64 items-center justify-center text-sm text-slate-400">
            Disponível após o módulo Alertas
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
