import "./load-env";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { profiles } from "./schema";

// Todo novo cadastro nasce com role='consulta' (ver drizzle/0001_rls_policies.sql,
// handle_new_user). Este script cria (ou promove) o primeiro administrador da campanha
// usando a service role key, que tem permissão de admin no Supabase Auth.
//
// Uso: npx tsx src/db/create-admin.ts <email> <senha> ["Nome completo"]
async function main() {
  const [email, password, nome] = process.argv.slice(2);

  if (!email || !password) {
    console.error('Uso: npx tsx src/db/create-admin.ts <email> <senha> ["Nome completo"]');
    process.exitCode = 1;
    return;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY precisam estar definidas em .env.local.",
    );
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: nome ? { nome } : undefined,
  });

  if (error) {
    throw error;
  }

  // O trigger handle_new_user já inseriu o profile com role='consulta'; promovemos aqui.
  await db
    .update(profiles)
    .set({ role: "administrador" })
    .where(eq(profiles.id, data.user.id));

  console.log(`Administrador criado: ${email} (id: ${data.user.id})`);
}

main()
  .catch((error) => {
    console.error("Erro ao criar administrador:", error);
    process.exitCode = 1;
  })
  .finally(() => process.exit());
