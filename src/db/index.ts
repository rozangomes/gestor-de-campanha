import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL não configurada. Veja .env.example.");
}

// prepare: false é exigido pelo pooler (pgbouncer/Supavisor) do Supabase em modo transaction.
// max baixo é de propósito: o pooler em modo transaction tem um limite de conexões simultâneas
// compartilhado entre todos os clientes do projeto: sem isso, páginas que disparam várias
// queries em paralelo (ex.: dashboard, relatórios) podem estourar esse limite e receber
// "canceling statement due to statement timeout" mesmo em queries triviais — não é lentidão da
// query, é a conexão ficando na fila do pooler. Com max baixo, postgres.js enfileira o excesso
// no próprio processo em vez de abrir conexão nova por query.
// max_lifetime recicla conexões periodicamente — evita reusar uma conexão que ficou "zumbi"
// (o pooler/rede derrubou o socket sem avisar o cliente), o que trava a query por muito tempo
// até um timeout de TCP em vez de simplesmente abrir uma conexão nova.
// connect_timeout evita que uma tentativa de conexão travada segure a fila indefinidamente.
const client = postgres(connectionString, {
  prepare: false,
  max: 5,
  idle_timeout: 20,
  max_lifetime: 60,
  connect_timeout: 10,
});

export const db = drizzle(client, { schema });
