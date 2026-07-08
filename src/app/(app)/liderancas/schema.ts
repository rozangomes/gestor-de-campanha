import { z } from "zod";

export const liderancaSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome."),
  fotoUrl: z.string().trim().url("URL inválida.").optional().or(z.literal("")),
  municipio: z.string().trim().min(1, "Informe o município."),
  bairro: z.string().trim().optional().or(z.literal("")),
  telefone: z.string().trim().optional().or(z.literal("")),
  partido: z.string().trim().optional().or(z.literal("")),
  cargo: z.string().trim().optional().or(z.literal("")),
  grauInfluencia: z.coerce.number().int().min(1).max(5),
  votosHistoricos: z.coerce.number().int().min(0),
  observacoes: z.string().trim().optional().or(z.literal("")),
});

// z.coerce.number() faz o tipo de entrada (string do input) divergir do tipo de saída (number).
// O formulário usa o tipo de entrada nos campos e o de saída no submit — ver lideranca-form.tsx.
export type LiderancaFormInput = z.input<typeof liderancaSchema>;
export type LiderancaFormOutput = z.output<typeof liderancaSchema>;
