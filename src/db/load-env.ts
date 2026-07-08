import { config } from "dotenv";

// Precisa ser o primeiro import nos scripts (seed.ts, create-admin.ts): imports em ESM são
// linkados/avaliados antes de qualquer código do próprio módulo rodar, então "./index" (que lê
// process.env.DATABASE_URL assim que é importado) só vê a env carregada se este módulo for
// importado antes dele na lista de imports.
config({ path: ".env.local" });
