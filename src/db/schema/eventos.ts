import { integer, numeric, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { estruturas } from "./estruturas";
import { liderancas } from "./liderancas";
import { profiles } from "./profiles";

export const eventos = pgTable("eventos", {
  id: uuid("id").defaultRandom().primaryKey(),
  nome: text("nome").notNull(),
  municipio: text("municipio").notNull(),
  bairro: text("bairro"),
  data: timestamp("data", { withTimezone: true }).notNull(),
  responsavel: text("responsavel"),
  estruturaId: uuid("estrutura_id").references(() => estruturas.id, { onDelete: "set null" }),
  custoPrevisto: numeric("custo_previsto", { precision: 14, scale: 2 }).notNull().default("0"),
  custoRealizado: numeric("custo_realizado", { precision: 14, scale: 2 }).notNull().default("0"),
  publicoEstimado: integer("publico_estimado").notNull().default(0),
  publicoPresente: integer("publico_presente").notNull().default(0),
  apoiadoresCadastradosEvento: integer("apoiadores_cadastrados_evento").notNull().default(0),
  observacoes: text("observacoes"),
  createdBy: uuid("created_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Lideranças presentes no evento (N:N).
export const eventoLiderancas = pgTable(
  "evento_liderancas",
  {
    eventoId: uuid("evento_id")
      .notNull()
      .references(() => eventos.id, { onDelete: "cascade" }),
    liderancaId: uuid("lideranca_id")
      .notNull()
      .references(() => liderancas.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.eventoId, table.liderancaId] })],
);

export type Evento = typeof eventos.$inferSelect;
export type NewEvento = typeof eventos.$inferInsert;
