import { z } from "zod";
import { acordoStatusEnum, formaPagamentoEnum } from "@/db/schema";

export const acordoSchema = z.object({
  liderancaId: z.string().uuid("Selecione uma liderança."),
  cpfCnpj: z.string().trim().optional().or(z.literal("")),
  telefone: z.string().trim().optional().or(z.literal("")),
  municipio: z.string().trim().min(1, "Informe o município."),
  bairro: z.string().trim().optional().or(z.literal("")),
  partido: z.string().trim().optional().or(z.literal("")),
  cargoFuncao: z.string().trim().optional().or(z.literal("")),
  responsavelNegociacao: z.string().trim().optional().or(z.literal("")),
  valorNegociado: z.coerce.number().min(0, "Valor não pode ser negativo."),
  formaPagamento: z.enum(formaPagamentoEnum.enumValues).optional().or(z.literal("")),
  status: z.enum(acordoStatusEnum.enumValues),
  votosPrometidos: z.coerce.number().int().min(0),
  apoiadoresPrometidos: z.coerce.number().int().min(0),
  coordenadoresVinculados: z.coerce.number().int().min(0),
  gruposWhatsapp: z.coerce.number().int().min(0),
  eventosPrevistos: z.coerce.number().int().min(0),
  observacoes: z.string().trim().optional().or(z.literal("")),
});

export type AcordoFormInput = z.input<typeof acordoSchema>;
export type AcordoFormOutput = z.output<typeof acordoSchema>;

export const ACORDO_STATUS_LABELS: Record<(typeof acordoStatusEnum.enumValues)[number], string> = {
  em_negociacao: "Em negociação",
  fechado: "Fechado",
  ativo: "Ativo",
  pausado: "Pausado",
  concluido: "Concluído",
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
