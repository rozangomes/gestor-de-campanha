import { date, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { apoiadorOrigemEnum, apoiadorStatusEnum } from "./enums";
import { liderancas } from "./liderancas";
import { acordosPoliticos } from "./acordos";
import { profiles } from "./profiles";

export const apoiadores = pgTable("apoiadores", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: text("nome").notNull(),
  telefone: text("telefone"),
  municipio: text("municipio").notNull(),
  bairro: text("bairro"),
  liderancaId: uuid("lideranca_id").references(() => liderancas.id, { onDelete: "set null" }),
  acordoId: uuid("acordo_id").references(() => acordosPoliticos.id, { onDelete: "set null" }),
  origem: apoiadorOrigemEnum("origem").notNull().default("outro"),
  status: apoiadorStatusEnum("status").notNull().default("indeciso"),
  dataCadastro: date("data_cadastro").notNull().default(sql`current_date`),
  observacoes: text("observacoes"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Apoiador = typeof apoiadores.$inferSelect;
export type NewApoiador = typeof apoiadores.$inferInsert;
