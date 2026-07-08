import { z } from "zod";

export const eventoSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome do evento."),
  municipio: z.string().trim().min(1, "Informe o município."),
  bairro: z.string().trim().optional().or(z.literal("")),
  data: z.string().min(1, "Informe a data."),
  responsavel: z.string().trim().optional().or(z.literal("")),
  estruturaId: z.string().uuid().optional().or(z.literal("")),
  custoPrevisto: z.coerce.number().min(0),
  custoRealizado: z.coerce.number().min(0),
  publicoEstimado: z.coerce.number().int().min(0),
  publicoPresente: z.coerce.number().int().min(0),
  apoiadoresCadastradosEvento: z.coerce.number().int().min(0),
  observacoes: z.string().trim().optional().or(z.literal("")),
  liderancasIds: z.array(z.string().uuid()).optional().default([]),
});

export type EventoFormInput = z.input<typeof eventoSchema>;
export type EventoFormOutput = z.output<typeof eventoSchema>;
