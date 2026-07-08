import { requireModuleAccess } from "@/lib/auth/permissions";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { ReportSection } from "@/components/reports/report-section";
import { ReportTable } from "@/components/reports/report-table";
import { PrintButton } from "@/components/reports/print-button";
import { CATEGORIA_LABELS } from "../financeiro/contas-pagar/schema";
import { RelatoriosFilters } from "./relatorios-filters";
import {
  getContasFuturas,
  getContasVencidas,
  getEficienciaEventos,
  getEvolucaoSemanal,
  getFiltroOptions,
  getFluxoCaixa,
  getGastosPorCategoria,
  getGastosPorLideranca,
  getGastosPorMunicipio,
  getIndicadoresAcordos,
  type RelatorioFiltros,
} from "./queries";

export default async function RelatoriosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireModuleAccess("relatorios");
  const params = await searchParams;

  const filtros: RelatorioFiltros = {
    dataInicio: params.dataInicio || undefined,
    dataFim: params.dataFim || undefined,
    municipio: params.municipio || undefined,
    liderancaId: params.liderancaId || undefined,
    categoria: (params.categoria as RelatorioFiltros["categoria"]) || undefined,
  };

  const [
    filtroOptions,
    fluxoCaixa,
    gastosPorCategoria,
    gastosPorMunicipio,
    gastosPorLideranca,
    contasVencidas,
    contasFuturas,
    indicadoresAcordos,
    eficienciaEventos,
    evolucaoSemanal,
  ] = await Promise.all([
    getFiltroOptions(),
    getFluxoCaixa(filtros),
    getGastosPorCategoria(filtros),
    getGastosPorMunicipio(filtros),
    getGastosPorLideranca(filtros),
    getContasVencidas(filtros),
    getContasFuturas(filtros),
    getIndicadoresAcordos(filtros),
    getEficienciaEventos(filtros),
    getEvolucaoSemanal(filtros),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Relatórios</h1>
          <p className="text-sm text-slate-500">Fluxo de caixa, rankings e indicadores da campanha</p>
        </div>
        <PrintButton />
      </div>

      <RelatoriosFilters searchParams={params} liderancasOptions={filtroOptions.liderancas} />

      <ReportSection
        title="Fluxo de caixa (por mês)"
        csvFilename="fluxo-de-caixa"
        csvRows={fluxoCaixa.map((r) => ({ mes: r.mes, entradas: r.entradas, saidas: r.saidas, saldo: r.saldo }))}
      >
        <ReportTable
          rowKey={(r) => r.mes}
          data={fluxoCaixa}
          columns={[
            { header: "Mês", accessor: (r) => r.mes },
            { header: "Entradas", accessor: (r) => formatCurrency(r.entradas), align: "right" },
            { header: "Saídas", accessor: (r) => formatCurrency(r.saidas), align: "right" },
            {
              header: "Saldo",
              accessor: (r) => (
                <span className={r.saldo >= 0 ? "text-emerald-600" : "text-red-600"}>{formatCurrency(r.saldo)}</span>
              ),
              align: "right",
            },
          ]}
        />
      </ReportSection>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ReportSection
          title="Gastos por categoria"
          csvFilename="gastos-por-categoria"
          csvRows={gastosPorCategoria.map((g) => ({ categoria: CATEGORIA_LABELS[g.chave as keyof typeof CATEGORIA_LABELS] ?? g.chave, valor: g.valor }))}
        >
          <ReportTable
            rowKey={(r) => r.chave}
            data={gastosPorCategoria}
            columns={[
              { header: "Categoria", accessor: (r) => CATEGORIA_LABELS[r.chave as keyof typeof CATEGORIA_LABELS] ?? r.chave },
              { header: "Valor", accessor: (r) => formatCurrency(r.valor), align: "right" },
            ]}
          />
        </ReportSection>

        <ReportSection
          title="Gastos por município"
          csvFilename="gastos-por-municipio"
          csvRows={gastosPorMunicipio.map((g) => ({ municipio: g.chave, valor: g.valor }))}
        >
          <ReportTable
            rowKey={(r) => r.chave}
            data={gastosPorMunicipio}
            columns={[
              { header: "Município", accessor: (r) => r.chave },
              { header: "Valor", accessor: (r) => formatCurrency(r.valor), align: "right" },
            ]}
          />
        </ReportSection>

        <ReportSection
          title="Gastos por liderança"
          csvFilename="gastos-por-lideranca"
          csvRows={gastosPorLideranca.map((g) => ({ lideranca: g.chave, valor: g.valor }))}
        >
          <ReportTable
            rowKey={(r) => r.chave}
            data={gastosPorLideranca}
            columns={[
              { header: "Liderança", accessor: (r) => r.chave },
              { header: "Valor", accessor: (r) => formatCurrency(r.valor), align: "right" },
            ]}
          />
        </ReportSection>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ReportSection
          title="Contas vencidas"
          csvFilename="contas-vencidas"
          csvRows={contasVencidas.map((c) => ({ descricao: c.descricao, municipio: c.municipio ?? "", valor: c.valor, vencimento: c.vencimento }))}
        >
          <ReportTable
            rowKey={(r) => r.id}
            data={contasVencidas}
            columns={[
              { header: "Descrição", accessor: (r) => r.descricao },
              { header: "Vencimento", accessor: (r) => formatDate(r.vencimento) },
              { header: "Valor", accessor: (r) => <span className="text-red-600">{formatCurrency(r.valor)}</span>, align: "right" },
            ]}
          />
        </ReportSection>

        <ReportSection
          title="Contas futuras"
          csvFilename="contas-futuras"
          csvRows={contasFuturas.map((c) => ({ descricao: c.descricao, municipio: c.municipio ?? "", valor: c.valor, vencimento: c.vencimento }))}
        >
          <ReportTable
            rowKey={(r) => r.id}
            data={contasFuturas}
            columns={[
              { header: "Descrição", accessor: (r) => r.descricao },
              { header: "Vencimento", accessor: (r) => formatDate(r.vencimento) },
              { header: "Valor", accessor: (r) => formatCurrency(r.valor), align: "right" },
            ]}
          />
        </ReportSection>
      </div>

      <ReportSection
        title="Ranking de lideranças · custo por apoiador · custo por voto potencial"
        csvFilename="ranking-liderancas"
        csvRows={indicadoresAcordos.map((a) => ({
          lideranca: a.liderancaNome,
          municipio: a.municipio,
          custoPorApoiador: a.custoPorApoiador ?? "",
          custoPorVotoPotencial: a.custoPorVotoPotencial ?? "",
          percentualEntrega: a.percentualEntrega.toFixed(0),
          indiceEficienciaPolitica: a.indiceEficienciaPolitica,
        }))}
      >
        <ReportTable
          rowKey={(r) => r.acordoId}
          data={indicadoresAcordos}
          columns={[
            { header: "Liderança", accessor: (r) => r.liderancaNome },
            { header: "Município", accessor: (r) => r.municipio },
            { header: "Custo/apoiador", accessor: (r) => (r.custoPorApoiador === null ? "—" : formatCurrency(r.custoPorApoiador)), align: "right" },
            { header: "Custo/voto", accessor: (r) => (r.custoPorVotoPotencial === null ? "—" : formatCurrency(r.custoPorVotoPotencial)), align: "right" },
            { header: "% Entrega", accessor: (r) => `${r.percentualEntrega.toFixed(0)}%`, align: "right" },
            { header: "Eficiência", accessor: (r) => `${r.indiceEficienciaPolitica}/100`, align: "right" },
          ]}
        />
      </ReportSection>

      <ReportSection
        title="Eficiência dos eventos"
        csvFilename="eficiencia-eventos"
        csvRows={eficienciaEventos.map((e) => ({
          evento: e.nome,
          municipio: e.municipio,
          data: formatDate(e.data),
          custoPorPresenca: e.custoPorPresenca ?? "",
          custoPorApoiadorCadastrado: e.custoPorApoiadorCadastrado ?? "",
          diferencaOrcamento: e.diferencaOrcamento,
        }))}
      >
        <ReportTable
          rowKey={(r) => r.eventoId}
          data={eficienciaEventos}
          columns={[
            { header: "Evento", accessor: (r) => r.nome },
            { header: "Município", accessor: (r) => r.municipio },
            { header: "Data", accessor: (r) => formatDate(r.data) },
            { header: "Custo/presença", accessor: (r) => (r.custoPorPresenca === null ? "—" : formatCurrency(r.custoPorPresenca)), align: "right" },
            {
              header: "Custo/apoiador",
              accessor: (r) => (r.custoPorApoiadorCadastrado === null ? "—" : formatCurrency(r.custoPorApoiadorCadastrado)),
              align: "right",
            },
            {
              header: "Diferença orçamento",
              accessor: (r) => (
                <span className={r.diferencaOrcamento > 0 ? "text-red-600" : "text-emerald-600"}>
                  {r.diferencaOrcamento > 0 ? "+" : ""}
                  {formatCurrency(r.diferencaOrcamento)}
                </span>
              ),
              align: "right",
            },
          ]}
        />
      </ReportSection>

      <ReportSection
        title="Evolução semanal da campanha (novos apoiadores)"
        csvFilename="evolucao-semanal"
        csvRows={evolucaoSemanal.map((e) => ({ semana: e.semana, novosApoiadores: e.novosApoiadores }))}
      >
        <ReportTable
          rowKey={(r) => r.semana}
          data={evolucaoSemanal}
          columns={[
            { header: "Semana de", accessor: (r) => formatDate(r.semana) },
            { header: "Novos apoiadores", accessor: (r) => formatNumber(r.novosApoiadores), align: "right" },
          ]}
        />
      </ReportSection>
    </div>
  );
}
