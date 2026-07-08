import { date, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import {
  categoriaFinanceiraEnum,
  contaPagarStatusEnum,
  contaReceberOrigemEnum,
  contaReceberStatusEnum,
  formaPagamentoEnum,
  vinculoTipoEnum,
} from "./enums";
import { profiles } from "./profiles";

// vinculoTipo/vinculoId formam uma referência polimórfica (acordo | equipe | estrutura | evento).
// Não há FK real no banco porque aponta para tabelas diferentes; a integridade é garantida na
// camada de aplicação (src/lib/vinculos.ts, a criar no módulo Financeiro).
export const contasPagar = pgTable("contas_pagar", {
  id: uuid("id").defaultRandom().primaryKey(),
  descricao: text("descricao").notNull(),
  fornecedor: text("fornecedor"),
  categoria: categoriaFinanceiraEnum("categoria").notNull(),
  centroCusto: text("centro_custo"),
  municipio: text("municipio"),
  valor: numeric("valor", { precision: 14, scale: 2 }).notNull(),
  vencimento: date("vencimento").notNull(),
  status: contaPagarStatusEnum("status").notNull().default("aberto"),
  formaPagamento: formaPagamentoEnum("forma_pagamento"),
  comprovanteUrl: text("comprovante_url"),
  vinculoTipo: vinculoTipoEnum("vinculo_tipo"),
  vinculoId: uuid("vinculo_id"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contasReceber = pgTable("contas_receber", {
  id: uuid("id").defaultRandom().primaryKey(),
  descricao: text("descricao").notNull(),
  origem: contaReceberOrigemEnum("origem").notNull(),
  valor: numeric("valor", { precision: 14, scale: 2 }).notNull(),
  previsaoRecebimento: date("previsao_recebimento").notNull(),
  status: contaReceberStatusEnum("status").notNull().default("previsto"),
  comprovanteUrl: text("comprovante_url"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ContaPagar = typeof contasPagar.$inferSelect;
export type NewContaPagar = typeof contasPagar.$inferInsert;
export type ContaReceber = typeof contasReceber.$inferSelect;
export type NewContaReceber = typeof contasReceber.$inferInsert;
