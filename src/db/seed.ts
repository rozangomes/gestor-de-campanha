import "./load-env";
import { db } from "./index";
import {
  liderancas,
  acordosPoliticos,
  apoiadores,
  equipes,
  estruturas,
  eventos,
  eventoLiderancas,
  contasPagar,
  contasReceber,
} from "./schema";

// Dados fictícios para desenvolvimento/demo. Datas são relativas a "hoje" para que os alertas
// (conta vencida, conta vencendo em 7 dias etc.) façam sentido não importa quando o seed rodar.
function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

async function main() {
  console.log("Seed: limpando tabelas...");
  await db.delete(contasPagar);
  await db.delete(contasReceber);
  await db.delete(eventoLiderancas);
  await db.delete(eventos);
  await db.delete(apoiadores);
  await db.delete(acordosPoliticos);
  await db.delete(equipes);
  await db.delete(estruturas);
  await db.delete(liderancas);

  console.log("Seed: lideranças...");
  const [
    liderancaAna,
    liderancaCarlos,
    liderancaMaria,
    liderancaJoao,
  ] = await db
    .insert(liderancas)
    .values([
      {
        nome: "Ana Beatriz Souza",
        municipio: "Fortaleza",
        bairro: "Messejana",
        telefone: "85999990001",
        partido: "PSD",
        cargo: "Presidente de associação de bairro",
        grauInfluencia: 5,
        votosHistoricos: 3200,
        observacoes: "Forte liderança comunitária, referência na região sul de Fortaleza.",
      },
      {
        nome: "Carlos Eduardo Lima",
        municipio: "Caucaia",
        bairro: "Centro",
        telefone: "85999990002",
        partido: "MDB",
        cargo: "Vereador",
        grauInfluencia: 4,
        votosHistoricos: 1800,
        observacoes: "Base consolidada no centro de Caucaia.",
      },
      {
        nome: "Maria das Graças Pereira",
        municipio: "Maracanaú",
        bairro: "Pajuçara",
        telefone: "85999990003",
        partido: "PSD",
        cargo: "Líder religiosa",
        grauInfluencia: 3,
        votosHistoricos: 950,
        observacoes: "Boa capilaridade em igrejas evangélicas da região.",
      },
      {
        nome: "João Victor Almeida",
        municipio: "Eusébio",
        bairro: "Centro",
        telefone: "85999990004",
        partido: "PP",
        cargo: "Empresário local",
        grauInfluencia: 2,
        votosHistoricos: 400,
        observacoes: "Liderança nova, ainda em consolidação.",
      },
    ])
    .returning();

  console.log("Seed: acordos políticos...");
  const [acordoAna, acordoCarlos, acordoMaria, acordoJoao] = await db
    .insert(acordosPoliticos)
    .values([
      {
        liderancaId: liderancaAna.id,
        cpfCnpj: "111.111.111-11",
        telefone: liderancaAna.telefone,
        municipio: liderancaAna.municipio,
        bairro: liderancaAna.bairro,
        partido: liderancaAna.partido,
        cargoFuncao: liderancaAna.cargo,
        responsavelNegociacao: "Coordenação Geral",
        valorNegociado: "15000.00",
        formaPagamento: "pix",
        status: "ativo",
        votosPrometidos: 3000,
        apoiadoresPrometidos: 300,
        coordenadoresVinculados: 3,
        gruposWhatsapp: 5,
        eventosPrevistos: 4,
        observacoes: "Acordo prioritário, região com maior potencial de votos.",
      },
      {
        liderancaId: liderancaCarlos.id,
        cpfCnpj: "222.222.222-22",
        telefone: liderancaCarlos.telefone,
        municipio: liderancaCarlos.municipio,
        bairro: liderancaCarlos.bairro,
        partido: liderancaCarlos.partido,
        cargoFuncao: liderancaCarlos.cargo,
        responsavelNegociacao: "Coordenação Geral",
        valorNegociado: "9000.00",
        formaPagamento: "transferencia",
        status: "ativo",
        votosPrometidos: 1600,
        apoiadoresPrometidos: 160,
        coordenadoresVinculados: 2,
        gruposWhatsapp: 3,
        eventosPrevistos: 2,
        observacoes: "Vereador com estrutura própria, baixo custo de manutenção.",
      },
      {
        liderancaId: liderancaMaria.id,
        cpfCnpj: "333.333.333-33",
        telefone: liderancaMaria.telefone,
        municipio: liderancaMaria.municipio,
        bairro: liderancaMaria.bairro,
        partido: liderancaMaria.partido,
        cargoFuncao: liderancaMaria.cargo,
        responsavelNegociacao: "Coordenação Política",
        valorNegociado: "5000.00",
        formaPagamento: "pix",
        status: "em_negociacao",
        votosPrometidos: 900,
        apoiadoresPrometidos: 100,
        coordenadoresVinculados: 1,
        gruposWhatsapp: 2,
        eventosPrevistos: 1,
        observacoes: "Ainda fechando detalhes de contrapartida.",
      },
      {
        liderancaId: liderancaJoao.id,
        cpfCnpj: "444.444.444-44",
        telefone: liderancaJoao.telefone,
        municipio: liderancaJoao.municipio,
        bairro: liderancaJoao.bairro,
        partido: liderancaJoao.partido,
        cargoFuncao: liderancaJoao.cargo,
        responsavelNegociacao: "Coordenação Política",
        valorNegociado: "6000.00",
        formaPagamento: "dinheiro",
        status: "pausado",
        votosPrometidos: 400,
        apoiadoresPrometidos: 80,
        coordenadoresVinculados: 1,
        gruposWhatsapp: 1,
        eventosPrevistos: 1,
        observacoes: "Pausado até revisão de contrapartidas — entrega abaixo do esperado.",
      },
    ])
    .returning();

  console.log("Seed: apoiadores...");
  const origens = ["evento", "whatsapp", "formulario", "indicacao", "rua", "igreja"] as const;
  const apoiadoresRows = [
    { lideranca: liderancaAna, acordo: acordoAna, count: 6 },
    { lideranca: liderancaCarlos, acordo: acordoCarlos, count: 5 },
    { lideranca: liderancaMaria, acordo: acordoMaria, count: 3 },
    { lideranca: liderancaJoao, acordo: acordoJoao, count: 2 },
  ].flatMap(({ lideranca, acordo, count }, groupIndex) =>
    Array.from({ length: count }, (_, i) => ({
      nome: `Apoiador ${groupIndex + 1}-${i + 1}`,
      telefone: `8598887${groupIndex}${String(i).padStart(3, "0")}`,
      municipio: lideranca.municipio,
      bairro: lideranca.bairro,
      liderancaId: lideranca.id,
      acordoId: acordo.id,
      origem: origens[(groupIndex + i) % origens.length],
      status: (["ativo", "convertido", "indeciso"] as const)[i % 3],
      dataCadastro: daysFromNow(-(i * 4 + groupIndex)),
    })),
  );
  await db.insert(apoiadores).values(apoiadoresRows);

  console.log("Seed: equipes...");
  const [coordenadorGeral] = await db
    .insert(equipes)
    .values({
      nome: "Rafael Nogueira",
      cpf: "555.555.555-55",
      telefone: "85999991001",
      funcao: "coordenador_geral",
      municipio: "Fortaleza",
      valorContratado: "6000.00",
      formaPagamento: "pix",
      pix: "rafael.nogueira@email.com",
      status: "ativo",
      observacoes: "Coordenação geral da campanha.",
    })
    .returning();

  await db.insert(equipes).values([
    {
      nome: "Bruna Castro",
      cpf: "666.666.666-66",
      telefone: "85999991002",
      funcao: "coordenador_municipal",
      municipio: "Caucaia",
      supervisorId: coordenadorGeral.id,
      liderancaId: liderancaCarlos.id,
      valorContratado: "3000.00",
      formaPagamento: "pix",
      status: "ativo",
    },
    {
      nome: "Diego Farias",
      cpf: "777.777.777-77",
      telefone: "85999991003",
      funcao: "cabo_eleitoral",
      municipio: "Maracanaú",
      supervisorId: coordenadorGeral.id,
      liderancaId: liderancaMaria.id,
      valorContratado: "1500.00",
      formaPagamento: "pix",
      status: "ativo",
    },
    {
      nome: "Patrícia Gomes",
      cpf: "888.888.888-88",
      telefone: "85999991004",
      funcao: "designer",
      municipio: "Fortaleza",
      supervisorId: coordenadorGeral.id,
      valorContratado: "2500.00",
      formaPagamento: "transferencia",
      status: "ativo",
    },
    {
      nome: "Lucas Martins",
      cpf: "999.999.999-99",
      telefone: "85999991005",
      funcao: "videomaker",
      municipio: "Fortaleza",
      supervisorId: coordenadorGeral.id,
      valorContratado: "3500.00",
      formaPagamento: "pix",
      status: "ativo",
    },
    {
      nome: "Fernanda Ribeiro",
      cpf: "101.010.101-01",
      telefone: "85999991006",
      funcao: "advogado",
      municipio: "Fortaleza",
      valorContratado: "4000.00",
      formaPagamento: "boleto",
      status: "ativo",
    },
  ]);

  console.log("Seed: estruturas...");
  const [comite, palco] = await db
    .insert(estruturas)
    .values([
      {
        tipo: "comite",
        nomeDescricao: "Comitê Central",
        municipio: "Fortaleza",
        bairro: "Centro",
        responsavel: "Rafael Nogueira",
        valor: "4500.00",
        tipoValor: "mensal",
        dataInicio: daysFromNow(-60),
        status: "ativo",
      },
      {
        tipo: "palco",
        nomeDescricao: "Palco + som para eventos de rua",
        municipio: "Fortaleza",
        responsavel: "Lucas Martins",
        valor: "2200.00",
        tipoValor: "total",
        dataInicio: daysFromNow(-10),
        status: "ativo",
      },
      {
        tipo: "carro",
        nomeDescricao: "Carro de som",
        municipio: "Caucaia",
        responsavel: "Bruna Castro",
        valor: "1800.00",
        tipoValor: "mensal",
        dataInicio: daysFromNow(-30),
        dataFim: daysFromNow(5),
        status: "ativo",
      },
      {
        tipo: "casa_apoio",
        nomeDescricao: "Casa de apoio Messejana",
        municipio: "Fortaleza",
        bairro: "Messejana",
        responsavel: "Ana Beatriz Souza",
        valor: "1200.00",
        tipoValor: "mensal",
        dataInicio: daysFromNow(-45),
        status: "ativo",
      },
    ])
    .returning();

  console.log("Seed: eventos...");
  const [eventoRealizado, eventoFuturo] = await db
    .insert(eventos)
    .values([
      {
        nome: "Caminhada Messejana",
        municipio: "Fortaleza",
        bairro: "Messejana",
        data: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        responsavel: "Rafael Nogueira",
        estruturaId: palco.id,
        custoPrevisto: "3000.00",
        custoRealizado: "3400.00",
        publicoEstimado: 300,
        publicoPresente: 260,
        apoiadoresCadastradosEvento: 22,
      },
      {
        nome: "Comício Centro de Caucaia",
        municipio: "Caucaia",
        bairro: "Centro",
        data: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        responsavel: "Bruna Castro",
        estruturaId: comite.id,
        custoPrevisto: "5000.00",
        custoRealizado: "0",
        publicoEstimado: 500,
        publicoPresente: 0,
        apoiadoresCadastradosEvento: 0,
      },
    ])
    .returning();

  await db.insert(eventoLiderancas).values([
    { eventoId: eventoRealizado.id, liderancaId: liderancaAna.id },
    { eventoId: eventoFuturo.id, liderancaId: liderancaCarlos.id },
  ]);

  console.log("Seed: contas a pagar...");
  await db.insert(contasPagar).values([
    {
      descricao: "Aluguel comitê central - mês vigente",
      fornecedor: "Imobiliária Central",
      categoria: "estrutura",
      centroCusto: "Estrutura",
      municipio: "Fortaleza",
      valor: "4500.00",
      vencimento: daysFromNow(-3),
      status: "vencido",
      formaPagamento: "transferencia",
      vinculoTipo: "estrutura",
      vinculoId: comite.id,
    },
    {
      descricao: "Cachê carro de som - Caucaia",
      fornecedor: "Sonorização Nordeste",
      categoria: "estrutura",
      centroCusto: "Estrutura",
      municipio: "Caucaia",
      valor: "1800.00",
      vencimento: daysFromNow(2),
      status: "aberto",
      formaPagamento: "pix",
      vinculoTipo: "estrutura",
      vinculoId: comite.id,
    },
    {
      descricao: "Pagamento coordenação geral - julho",
      fornecedor: "Rafael Nogueira",
      categoria: "equipe",
      centroCusto: "Equipe",
      municipio: "Fortaleza",
      valor: "6000.00",
      vencimento: daysFromNow(5),
      status: "aberto",
      formaPagamento: "pix",
      vinculoTipo: "equipe",
      vinculoId: coordenadorGeral.id,
    },
    {
      descricao: "Material gráfico - santinhos e adesivos",
      fornecedor: "Gráfica Rápida",
      categoria: "material_grafico",
      centroCusto: "Comunicação",
      municipio: "Fortaleza",
      valor: "3200.00",
      vencimento: daysFromNow(-8),
      status: "vencido",
      formaPagamento: "boleto",
    },
    {
      descricao: "Custo evento Caminhada Messejana",
      fornecedor: "Sonorização Nordeste",
      categoria: "eventos",
      centroCusto: "Eventos",
      municipio: "Fortaleza",
      valor: "3400.00",
      vencimento: daysFromNow(-9),
      status: "pago",
      formaPagamento: "pix",
      vinculoTipo: "evento",
      vinculoId: eventoRealizado.id,
    },
    {
      descricao: "Repasse acordo político - Ana Beatriz",
      fornecedor: "Ana Beatriz Souza",
      categoria: "mobilizacao",
      centroCusto: "Político",
      municipio: "Fortaleza",
      valor: "5000.00",
      vencimento: daysFromNow(1),
      status: "aberto",
      formaPagamento: "pix",
      vinculoTipo: "acordo",
      vinculoId: acordoAna.id,
    },
    {
      descricao: "Consultoria jurídica eleitoral",
      fornecedor: "Fernanda Ribeiro Advocacia",
      categoria: "juridico",
      centroCusto: "Jurídico",
      municipio: "Fortaleza",
      valor: "4000.00",
      vencimento: daysFromNow(15),
      status: "aberto",
      formaPagamento: "boleto",
    },
    {
      descricao: "Combustível carro de som",
      fornecedor: "Posto Ipiranga BR-020",
      categoria: "transporte",
      centroCusto: "Estrutura",
      municipio: "Caucaia",
      valor: "600.00",
      vencimento: daysFromNow(6),
      status: "aberto",
      formaPagamento: "pix",
    },
  ]);

  console.log("Seed: contas a receber...");
  await db.insert(contasReceber).values([
    {
      descricao: "Repasse fundo eleitoral - 1ª parcela",
      origem: "fundo_eleitoral",
      valor: "40000.00",
      previsaoRecebimento: daysFromNow(10),
      status: "previsto",
    },
    {
      descricao: "Doação pessoa física - apoiador Fortaleza",
      origem: "doacao",
      valor: "2000.00",
      previsaoRecebimento: daysFromNow(-2),
      status: "recebido",
    },
    {
      descricao: "Repasse fundo partidário",
      origem: "fundo_partidario",
      valor: "15000.00",
      previsaoRecebimento: daysFromNow(20),
      status: "previsto",
    },
    {
      descricao: "Doação empresa local",
      origem: "doacao",
      valor: "5000.00",
      previsaoRecebimento: daysFromNow(-5),
      status: "atrasado",
    },
  ]);

  console.log("Seed concluído com sucesso.");
}

main()
  .catch((error) => {
    console.error("Erro ao rodar o seed:", error);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
