import { z } from "zod";
import { equipeFuncaoEnum, formaPagamentoEnum, statusContratacaoEnum } from "@/db/schema";

export const equipeSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome."),
  cpf: z.string().trim().optional().or(z.literal("")),
  telefone: z.string().trim().optional().or(z.literal("")),
  funcao: z.enum(equipeFuncaoEnum.enumValues),
  municipio: z.string().trim().min(1, "Informe o município."),
  supervisorId: z.string().uuid().optional().or(z.literal("")),
  liderancaId: z.string().uuid().optional().or(z.literal("")),
  valorContratado: z.coerce.number().min(0, "Valor não pode ser negativo."),
  formaPagamento: z.enum(formaPagamentoEnum.enumValues).optional().or(z.literal("")),
  pix: z.string().trim().optional().or(z.literal("")),
  status: z.enum(statusContratacaoEnum.enumValues),
  contratoUrl: z.string().trim().url("URL inválida.").optional().or(z.literal("")),
  observacoes: z.string().trim().optional().or(z.literal("")),
});

export type EquipeFormInput = z.input<typeof equipeSchema>;
export type EquipeFormOutput = z.output<typeof equipeSchema>;

export const FUNCAO_LABELS: Record<(typeof equipeFuncaoEnum.enumValues)[number], string> = {
  coordenador_geral: "Coordenador geral",
  coordenador_municipal: "Coordenador municipal",
  coordenador_bairro: "Coordenador de bairro",
  cabo_eleitoral: "Cabo eleitoral",
  motorista: "Motorista",
  designer: "Designer",
  videomaker: "Videomaker",
  fotografo: "Fotógrafo",
  social_media: "Social media",
  advogado: "Advogado",
  contador: "Contador",
  seguranca: "Segurança",
  apoio_operacional: "Apoio operacional",
};

export const STATUS_CONTRATACAO_LABELS: Record<(typeof statusContratacaoEnum.enumValues)[number], string> = {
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
