import { z } from "zod";
import { categoriaFinanceiraEnum, contaPagarStatusEnum, formaPagamentoEnum, vinculoTipoEnum } from "@/db/schema";

export const contaPagarSchema = z.object({
  descricao: z.string().trim().min(1, "Informe a descrição."),
  fornecedor: z.string().trim().optional().or(z.literal("")),
  categoria: z.enum(categoriaFinanceiraEnum.enumValues),
  centroCusto: z.string().trim().optional().or(z.literal("")),
  municipio: z.string().trim().optional().or(z.literal("")),
  valor: z.coerce.number().positive("Informe um valor maior que zero."),
  vencimento: z.string().min(1, "Informe o vencimento."),
  status: z.enum(contaPagarStatusEnum.enumValues),
  formaPagamento: z.enum(formaPagamentoEnum.enumValues).optional().or(z.literal("")),
  comprovanteUrl: z.string().trim().url("URL inválida.").optional().or(z.literal("")),
  vinculoTipo: z.enum(vinculoTipoEnum.enumValues).optional().or(z.literal("")),
  vinculoId: z.string().uuid().optional().or(z.literal("")),
});

export type ContaPagarFormInput = z.input<typeof contaPagarSchema>;
export type ContaPagarFormOutput = z.output<typeof contaPagarSchema>;

export const CATEGORIA_LABELS: Record<(typeof categoriaFinanceiraEnum.enumValues)[number], string> = {
  comunicacao: "Comunicação",
  mobilizacao: "Mobilização",
  eventos: "Eventos",
  transporte: "Transporte",
  alimentacao: "Alimentação",
  material_grafico: "Material gráfico",
  redes_sociais: "Redes sociais",
  juridico: "Jurídico",
  pesquisa: "Pesquisa",
  escritorio: "Escritório",
  estrutura: "Estrutura",
  equipe: "Equipe",
  outros: "Outros",
};

export const CONTA_PAGAR_STATUS_LABELS: Record<(typeof contaPagarStatusEnum.enumValues)[number], string> = {
  aberto: "Aberto",
  pago: "Pago",
  vencido: "Vencido",
  cancelado: "Cancelado",
};

export const FORMA_PAGAMENTO_LABELS: Record<(typeof formaPagamentoEnum.enumValues)[number], string> = {
  pix: "PIX",
  dinheiro: "Dinheiro",
  transferencia: "Transferência",
  cheque: "Cheque",
  cartao: "Cartão",
  boleto: "Boleto",
  outro: "Outro",
};

export const VINCULO_TIPO_LABELS: Record<(typeof vinculoTipoEnum.enumValues)[number], string> = {
  acordo: "Acordo político",
  equipe: "Equipe",
  estrutura: "Estrutura",
  evento: "Evento",
};
