import { z } from "zod";
import { apoiadorOrigemEnum, apoiadorStatusEnum } from "@/db/schema";

export const apoiadorSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome."),
  telefone: z.string().trim().optional().or(z.literal("")),
  municipio: z.string().trim().min(1, "Informe o município."),
  bairro: z.string().trim().optional().or(z.literal("")),
  liderancaId: z.string().uuid().optional().or(z.literal("")),
  acordoId: z.string().uuid().optional().or(z.literal("")),
  origem: z.enum(apoiadorOrigemEnum.enumValues),
  status: z.enum(apoiadorStatusEnum.enumValues),
  dataCadastro: z.string().min(1, "Informe a data de cadastro."),
  observacoes: z.string().trim().optional().or(z.literal("")),
});

export type ApoiadorFormInput = z.input<typeof apoiadorSchema>;
export type ApoiadorFormOutput = z.output<typeof apoiadorSchema>;

export const ORIGEM_LABELS: Record<(typeof apoiadorOrigemEnum.enumValues)[number], string> = {
  evento: "Evento",
  whatsapp: "WhatsApp",
  formulario: "Formulário",
  indicacao: "Indicação",
  rua: "Rua",
  igreja: "Igreja",
  associacao: "Associação",
  outro: "Outro",
};

export const STATUS_LABELS: Record<(typeof apoiadorStatusEnum.enumValues)[number], string> = {
  ativo: "Ativo",
  indeciso: "Indeciso",
  convertido: "Convertido",
  inativo: "Inativo",
};
