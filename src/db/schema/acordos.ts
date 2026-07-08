import { integer, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { acordoStatusEnum, formaPagamentoEnum } from "./enums";
import { liderancas } from "./liderancas";
import { profiles } from "./profiles";

// "Apoiadores cadastrados" não é uma coluna: é a contagem de `apoiadores.acordo_id` para este
// acordo. Datas previstas de pagamento também não são armazenadas aqui — cada parcela vira um
// registro em `contas_pagar` com vinculoTipo='acordo' e vinculoId=acordos_politicos.id.
export const acordosPoliticos = pgTable("acordos_politicos", {
  id: uuid("id").defaultRandom().primaryKey(),
  liderancaId: uuid("lideranca_id")
    .notNull()
    .references(() => liderancas.id, { onDelete: "restrict" }),
  cpfCnpj: text("cpf_cnpj"),
  telefone: text("telefone"),
  municipio: text("municipio").notNull(),
  bairro: text("bairro"),
  partido: text("partido"),
  cargoFuncao: text("cargo_funcao"),
  responsavelNegociacao: text("responsavel_negociacao"),
  valorNegociado: numeric("valor_negociado", { precision: 14, scale: 2 }).notNull().default("0"),
  formaPagamento: formaPagamentoEnum("forma_pagamento"),
  status: acordoStatusEnum("status").notNull().default("em_negociacao"),
  votosPrometidos: integer("votos_prometidos").notNull().default(0),
  apoiadoresPrometidos: integer("apoiadores_prometidos").notNull().default(0),
  coordenadoresVinculados: integer("coordenadores_vinculados").notNull().default(0),
  gruposWhatsapp: integer("grupos_whatsapp").notNull().default(0),
  eventosPrevistos: integer("eventos_previstos").notNull().default(0),
  observacoes: text("observacoes"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AcordoPolitico = typeof acordosPoliticos.$inferSelect;
export type NewAcordoPolitico = typeof acordosPoliticos.$inferInsert;
