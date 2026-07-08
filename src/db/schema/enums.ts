import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "administrador",
  "coordenador_financeiro",
  "coordenador_politico",
  "operador",
  "consulta",
]);

export const acordoStatusEnum = pgEnum("acordo_status", [
  "em_negociacao",
  "fechado",
  "ativo",
  "pausado",
  "concluido",
  "cancelado",
]);

export const apoiadorOrigemEnum = pgEnum("apoiador_origem", [
  "evento",
  "whatsapp",
  "formulario",
  "indicacao",
  "rua",
  "igreja",
  "associacao",
  "outro",
]);

export const apoiadorStatusEnum = pgEnum("apoiador_status", [
  "ativo",
  "indeciso",
  "convertido",
  "inativo",
]);

export const equipeFuncaoEnum = pgEnum("equipe_funcao", [
  "coordenador_geral",
  "coordenador_municipal",
  "coordenador_bairro",
  "cabo_eleitoral",
  "motorista",
  "designer",
  "videomaker",
  "fotografo",
  "social_media",
  "advogado",
  "contador",
  "seguranca",
  "apoio_operacional",
]);

// Status genérico de contratação/operação, reutilizado por equipes e estruturas.
export const statusContratacaoEnum = pgEnum("status_contratacao", [
  "ativo",
  "pausado",
  "concluido",
  "cancelado",
]);

export const estruturaTipoEnum = pgEnum("estrutura_tipo", [
  "comite",
  "casa_apoio",
  "carro",
  "van",
  "som",
  "palco",
  "tenda",
  "internet",
  "equipamento",
  "outro",
]);

export const tipoValorEnum = pgEnum("tipo_valor", ["mensal", "total"]);

export const contaPagarStatusEnum = pgEnum("conta_pagar_status", [
  "aberto",
  "pago",
  "vencido",
  "cancelado",
]);

export const contaReceberOrigemEnum = pgEnum("conta_receber_origem", [
  "doacao",
  "recurso_proprio",
  "fundo_eleitoral",
  "fundo_partidario",
  "reembolso",
  "outro",
]);

export const contaReceberStatusEnum = pgEnum("conta_receber_status", [
  "previsto",
  "recebido",
  "atrasado",
  "cancelado",
]);

export const categoriaFinanceiraEnum = pgEnum("categoria_financeira", [
  "comunicacao",
  "mobilizacao",
  "eventos",
  "transporte",
  "alimentacao",
  "material_grafico",
  "redes_sociais",
  "juridico",
  "pesquisa",
  "escritorio",
  "estrutura",
  "equipe",
  "outros",
]);

export const formaPagamentoEnum = pgEnum("forma_pagamento", [
  "pix",
  "dinheiro",
  "transferencia",
  "cheque",
  "cartao",
  "boleto",
  "outro",
]);

// Usado por contas a pagar para vincular a origem do gasto (polimórfico).
export const vinculoTipoEnum = pgEnum("vinculo_tipo", [
  "acordo",
  "equipe",
  "estrutura",
  "evento",
]);

// Usado pela tabela de anexos (polimórfica) para saber a qual módulo o arquivo pertence.
export const anexoEntidadeEnum = pgEnum("anexo_entidade", [
  "acordo",
  "equipe",
  "estrutura",
  "evento",
  "conta_pagar",
  "conta_receber",
  "lideranca",
]);

export const alertaTipoEnum = pgEnum("alerta_tipo", [
  "conta_vencida",
  "conta_vencendo",
  "acordo_baixa_entrega",
  "lideranca_custo_alto",
  "evento_acima_orcamento",
  "estrutura_contrato_vencendo",
  "equipe_pagamento_pendente",
]);

export const alertaSeveridadeEnum = pgEnum("alerta_severidade", [
  "info",
  "aviso",
  "critico",
]);
