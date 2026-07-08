import { z } from "zod";
import { estruturaTipoEnum, statusContratacaoEnum, tipoValorEnum } from "@/db/schema";

export const estruturaSchema = z
  .object({
    tipo: z.enum(estruturaTipoEnum.enumValues),
    nomeDescricao: z.string().trim().min(1, "Informe o nome ou descrição."),
    municipio: z.string().trim().min(1, "Informe o município."),
    bairro: z.string().trim().optional().or(z.literal("")),
    responsavel: z.string().trim().optional().or(z.literal("")),
    valor: z.coerce.number().min(0, "Valor não pode ser negativo."),
    tipoValor: z.enum(tipoValorEnum.enumValues),
    dataInicio: z.string().trim().optional().or(z.literal("")),
    dataFim: z.string().trim().optional().or(z.literal("")),
    status: z.enum(statusContratacaoEnum.enumValues),
    observacoes: z.string().trim().optional().or(z.literal("")),
  })
  .refine((data) => !data.dataFim || !data.dataInicio || data.dataFim >= data.dataInicio, {
    message: "Data de término não pode ser antes da data de início.",
    path: ["dataFim"],
  });

export type EstruturaFormInput = z.input<typeof estruturaSchema>;
export type EstruturaFormOutput = z.output<typeof estruturaSchema>;

export const TIPO_LABELS: Record<(typeof estruturaTipoEnum.enumValues)[number], string> = {
  comite: "Comitê",
  casa_apoio: "Casa de apoio",
  carro: "Carro",
  van: "Van",
  som: "Som",
  palco: "Palco",
  tenda: "Tenda",
  internet: "Internet",
  equipamento: "Equipamento",
  outro: "Outro",
};

export const TIPO_VALOR_LABELS: Record<(typeof tipoValorEnum.enumValues)[number], string> = {
  mensal: "Mensal",
  total: "Total",
};

export const STATUS_CONTRATACAO_LABELS: Record<(typeof statusContratacaoEnum.enumValues)[number], string> = {
  ativo: "Ativo",
  pausado: "Pausado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};
