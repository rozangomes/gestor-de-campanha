import { boolean, pgSchema, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { userRoleEnum } from "./enums";

// O Supabase gerencia auth.users; aqui só referenciamos a tabela para o FK de profiles.
// Não exportar: se exportada, drizzle-kit tenta gerar um CREATE TABLE para ela, o que
// colidiria com a tabela real do Supabase Auth. Mantida local só para o .references() abaixo.
const authSchema = pgSchema("auth");
const authUsers = authSchema.table("users", {
  id: uuid("id").primaryKey(),
});

// Perfil de aplicação 1:1 com auth.users, carrega o papel (role) usado pelas policies de RLS.
export const profiles = pgTable("profiles", {
  id: uuid("id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  nome: text("nome").notNull(),
  email: text("email").notNull(),
  role: userRoleEnum("role").notNull().default("consulta"),
  avatarUrl: text("avatar_url"),
  ativo: boolean("ativo").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
