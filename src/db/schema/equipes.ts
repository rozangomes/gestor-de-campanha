import { type AnyPgColumn, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { equipeFuncaoEnum, formaPagamentoEnum, statusContratacaoEnum } from "./enums";
import { liderancas } from "./liderancas";
import { profiles } from "./profiles";

// Datas de pagamento não são armazenadas aqui: cada parcela é um registro em `contas_pagar`
// com vinculoTipo='equipe' e vinculoId=equipes.id.
export const equipes = pgTable("equipes", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: text("nome").notNull(),
  cpf: text("cpf"),
  telefone: text("telefone"),
  funcao: equipeFuncaoEnum("funcao").notNull(),
  municipio: text("municipio").notNull(),
  // Autorreferência simples para hierarquia de supervisão (ex.: cabo eleitoral -> coordenador de bairro).
  supervisorId: uuid("supervisor_id").references((): AnyPgColumn => equipes.id, {
    onDelete: "set null",
  }),
  liderancaId: uuid("lideranca_id").references(() => liderancas.id, { onDelete: "set null" }),
  valorContratado: numeric("valor_contratado", { precision: 14, scale: 2 }).notNull().default("0"),
  formaPagamento: formaPagamentoEnum("forma_pagamento"),
  pix: text("pix"),
  status: statusContratacaoEnum("status").notNull().default("ativo"),
  contratoUrl: text("contrato_url"),
  observacoes: text("observacoes"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Equipe = typeof equipes.$inferSelect;
export type NewEquipe = typeof equipes.$inferInsert;
