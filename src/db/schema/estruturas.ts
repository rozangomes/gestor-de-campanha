import { date, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { estruturaTipoEnum, statusContratacaoEnum, tipoValorEnum } from "./enums";
import { profiles } from "./profiles";

export const estruturas = pgTable("estruturas", {
  id: uuid("id").defaultRandom().primaryKey(),
  tipo: estruturaTipoEnum("tipo").notNull(),
  nomeDescricao: text("nome_descricao").notNull(),
  municipio: text("municipio").notNull(),
  bairro: text("bairro"),
  responsavel: text("responsavel"),
  valor: numeric("valor", { precision: 14, scale: 2 }).notNull().default("0"),
  tipoValor: tipoValorEnum("tipo_valor").notNull().default("total"),
  dataInicio: date("data_inicio"),
  dataFim: date("data_fim"),
  status: statusContratacaoEnum("status").notNull().default("ativo"),
  observacoes: text("observacoes"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Estrutura = typeof estruturas.$inferSelect;
export type NewEstrutura = typeof estruturas.$inferInsert;
