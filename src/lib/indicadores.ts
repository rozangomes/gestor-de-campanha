// Indicadores do módulo Acordos Políticos (PRD, itens 2 e 13).
//
// Funções puras — não fazem query no banco. Quem chama é responsável por levantar os números
// (apoiadoresCadastrados = count de apoiadores.acordoId, eventosRealizados = count de eventos
// passados ligados à liderança via evento_liderancas etc.) e passar aqui.
//
// O Índice de Eficiência Política (0-100) não tem uma fórmula "oficial" de mercado — o PRD só
// pede que ela exista, seja de 0 a 100 e considere os fatores abaixo. A escolha de pesos e
// benchmarks é uma decisão de produto, documentada e isolada em constantes para ser fácil de
// recalibrar depois de rodar com dados reais de campanha.

export interface IndicadoresAcordoInput {
  valorNegociado: number;
  apoiadoresCadastrados: number;
  apoiadoresPrometidos: number;
  votosPrometidos: number;
  eventosRealizados: number;
  eventosPrevistos: number;
  grauInfluencia: number; // 1 a 5
  votosHistoricos: number;
}

export interface IndicadoresAcordoResult {
  custoPorApoiador: number | null;
  custoPorVotoPotencial: number | null;
  percentualEntrega: number;
  indiceEficienciaPolitica: number;
}

// Benchmarks de custo "bom" — ajustar conforme a realidade de cada campanha/região.
// Nota 100 se custo <= benchmark; cai linearmente até 0 em 3x o benchmark.
const BENCHMARK_CUSTO_POR_APOIADOR = 100; // R$ por apoiador cadastrado
const BENCHMARK_CUSTO_POR_VOTO = 15; // R$ por voto potencial prometido
const TETO_VOTOS_HISTORICOS = 5000; // votos históricos a partir do qual a nota satura em 100

// Pesos do Índice de Eficiência Política — devem somar 1.
const PESOS = {
  entrega: 0.35,
  custoPorApoiador: 0.2,
  custoPorVoto: 0.15,
  eventosRealizados: 0.1,
  influencia: 0.1,
  votosHistoricos: 0.1,
} as const;

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

function scoreCustoInvertido(custo: number | null, benchmark: number): number {
  if (custo === null) return 50; // sem apoiadores/votos cadastrados ainda: nota neutra, não penaliza nem beneficia
  if (custo <= 0) return 100;
  const ratio = custo / benchmark;
  return clamp(100 - ((ratio - 1) / 2) * 100);
}

export function calcularCustoPorApoiador(
  valorNegociado: number,
  apoiadoresCadastrados: number,
): number | null {
  return apoiadoresCadastrados > 0 ? valorNegociado / apoiadoresCadastrados : null;
}

export function calcularCustoPorVotoPotencial(
  valorNegociado: number,
  votosPrometidos: number,
): number | null {
  return votosPrometidos > 0 ? valorNegociado / votosPrometidos : null;
}

export function calcularPercentualEntrega(
  apoiadoresCadastrados: number,
  apoiadoresPrometidos: number,
): number {
  return apoiadoresPrometidos > 0 ? (apoiadoresCadastrados / apoiadoresPrometidos) * 100 : 0;
}

export function calcularIndicadoresAcordo(input: IndicadoresAcordoInput): IndicadoresAcordoResult {
  const custoPorApoiador = calcularCustoPorApoiador(input.valorNegociado, input.apoiadoresCadastrados);
  const custoPorVotoPotencial = calcularCustoPorVotoPotencial(input.valorNegociado, input.votosPrometidos);
  const percentualEntrega = calcularPercentualEntrega(
    input.apoiadoresCadastrados,
    input.apoiadoresPrometidos,
  );

  const scoreEntrega = clamp(percentualEntrega);
  const scoreCustoApoiador = scoreCustoInvertido(custoPorApoiador, BENCHMARK_CUSTO_POR_APOIADOR);
  const scoreCustoVoto = scoreCustoInvertido(custoPorVotoPotencial, BENCHMARK_CUSTO_POR_VOTO);
  const scoreEventos =
    input.eventosPrevistos > 0
      ? clamp((input.eventosRealizados / input.eventosPrevistos) * 100)
      : input.eventosRealizados > 0
        ? 100
        : 50;
  const scoreInfluencia = clamp((input.grauInfluencia / 5) * 100);
  const scoreVotosHistoricos = clamp((input.votosHistoricos / TETO_VOTOS_HISTORICOS) * 100);

  const indiceEficienciaPolitica = clamp(
    scoreEntrega * PESOS.entrega +
      scoreCustoApoiador * PESOS.custoPorApoiador +
      scoreCustoVoto * PESOS.custoPorVoto +
      scoreEventos * PESOS.eventosRealizados +
      scoreInfluencia * PESOS.influencia +
      scoreVotosHistoricos * PESOS.votosHistoricos,
  );

  return {
    custoPorApoiador,
    custoPorVotoPotencial,
    percentualEntrega,
    indiceEficienciaPolitica: Math.round(indiceEficienciaPolitica),
  };
}

// Indicadores do módulo Eventos (PRD, item 8).
export interface IndicadoresEventoInput {
  custoPrevisto: number;
  custoRealizado: number;
  publicoPresente: number;
  apoiadoresCadastradosEvento: number;
}

export interface IndicadoresEventoResult {
  custoPorPresenca: number | null;
  custoPorApoiadorCadastrado: number | null;
  diferencaOrcamento: number;
}

export function calcularIndicadoresEvento(input: IndicadoresEventoInput): IndicadoresEventoResult {
  return {
    custoPorPresenca:
      input.publicoPresente > 0 ? input.custoRealizado / input.publicoPresente : null,
    custoPorApoiadorCadastrado:
      input.apoiadoresCadastradosEvento > 0
        ? input.custoRealizado / input.apoiadoresCadastradosEvento
        : null,
    diferencaOrcamento: input.custoRealizado - input.custoPrevisto,
  };
}
