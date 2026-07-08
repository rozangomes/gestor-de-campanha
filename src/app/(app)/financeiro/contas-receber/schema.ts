import { z } from "zod";
import { contaReceberOrigemEnum, contaReceberStatusEnum } from "@/db/schema";

export const contaReceberSchema = z.object({
  descricao: z.string().trim().min(1, "Informe a descrição."),
  origem: z.enum(contaReceberOrigemEnum.enumValues),
  valor: z.coerce.number().positive("Informe um valor maior que zero."),
  previsaoRecebimento: z.string().min(1, "Informe a previsão de recebimento."),
  status: z.enum(contaReceberStatusEnum.enumValues),
  comprovanteUrl: z.string().trim().url("URL inválida.").optional().or(z.literal("")),
});

export type ContaReceberFormInput = z.input<typeof contaReceberSchema>;
export type ContaReceberFormOutput = z.output<typeof contaReceberSchema>;

export const ORIGEM_LABELS: Record<(typeof contaReceberOrigemEnum.enumValues)[number], string> = {
  doacao: "Doação",
  recurso_proprio: "Recurso próprio",
  fundo_eleitoral: "Fundo eleitoral",
  fundo_partidario: "Fundo partidário",
  reembolso: "Reembolso",
  outro: "Outro",
};

export const CONTA_RECEBER_STATUS_LABELS: Record<(typeof contaReceberStatusEnum.enumValues)[number], string> = {
  previsto: "Previsto",
  recebido: "Recebido",
  atrasado: "Atrasado",
  cancelado: "Cancelado",
};
