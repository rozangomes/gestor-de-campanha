import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { anexoEntidadeEnum } from "./enums";
import { profiles } from "./profiles";

// Tabela polimórfica de anexos: entidadeTipo + entidadeId apontam para o registro dono do
// arquivo (acordo, equipe, estrutura, evento, conta_pagar, conta_receber ou lideranca). Sem FK
// real pelo mesmo motivo de contas_pagar.vinculoId. O arquivo em si vive no Supabase Storage;
// aqui guardamos só a referência.
export const anexos = pgTable("anexos", {
  id: uuid("id").defaultRandom().primaryKey(),
  entidadeTipo: anexoEntidadeEnum("entidade_tipo").notNull(),
  entidadeId: uuid("entidade_id").notNull(),
  nomeArquivo: text("nome_arquivo").notNull(),
  url: text("url").notNull(),
  tipoMime: text("tipo_mime"),
  tamanhoBytes: integer("tamanho_bytes"),
  uploadedBy: uuid("uploaded_by").references(() => profiles.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Anexo = typeof anexos.$inferSelect;
export type NewAnexo = typeof anexos.$inferInsert;
