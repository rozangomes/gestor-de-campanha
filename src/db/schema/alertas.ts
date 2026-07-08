import { boolean, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { alertaSeveridadeEnum, alertaTipoEnum } from "./enums";

// Alertas são gerados por job/query (ver src/lib/alertas.ts, módulo Alertas) e persistidos aqui
// via upsert para permitir marcar como resolvido sem recalcular tudo a cada carregamento da tela.
// A constraint unique (tipo, entidadeTipo, entidadeId) é a chave do upsert.
export const alertas = pgTable(
  "alertas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tipo: alertaTipoEnum("tipo").notNull(),
    severidade: alertaSeveridadeEnum("severidade").notNull().default("aviso"),
    entidadeTipo: text("entidade_tipo").notNull(),
    entidadeId: uuid("entidade_id").notNull(),
    mensagem: text("mensagem").notNull(),
    resolvido: boolean("resolvido").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [unique().on(table.tipo, table.entidadeTipo, table.entidadeId)],
);

export type Alerta = typeof alertas.$inferSelect;
export type NewAlerta = typeof alertas.$inferInsert;
