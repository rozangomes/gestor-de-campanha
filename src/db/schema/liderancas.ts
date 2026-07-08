import { check, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { profiles } from "./profiles";

// Campos derivados do módulo (apoiadores vinculados, equipe vinculada, acordos vinculados,
// valor total investido) não são colunas: são calculados por query a partir de apoiadores,
// equipes e acordos_politicos que referenciam esta liderança. Ver src/lib/indicadores.ts.
export const liderancas = pgTable(
  "liderancas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    nome: text("nome").notNull(),
    fotoUrl: text("foto_url"),
    municipio: text("municipio").notNull(),
    bairro: text("bairro"),
    telefone: text("telefone"),
    partido: text("partido"),
    cargo: text("cargo"),
    // Grau de influência de 1 (baixo) a 5 (altíssimo), usado no Índice de Eficiência Política.
    grauInfluencia: integer("grau_influencia").notNull().default(3),
    votosHistoricos: integer("votos_historicos").notNull().default(0),
    observacoes: text("observacoes"),
    createdBy: uuid("created_by").references(() => profiles.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("grau_influencia_range", sql`${table.grauInfluencia} between 1 and 5`),
  ],
);

export type Lideranca = typeof liderancas.$inferSelect;
export type NewLideranca = typeof liderancas.$inferInsert;
