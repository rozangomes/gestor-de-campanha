import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Cliente Supabase para uso em Server Components, Server Actions e Route Handlers.
// Só serve para autenticação (auth.getUser/signIn/signOut); leitura/escrita de dados
// de negócio é feita via Drizzle (src/db) para ter tipagem e queries relacionais.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // set() chamado de um Server Component: ignorável, o middleware
            // já cuida de refrescar a sessão em cada request.
          }
        },
      },
    },
  );
}
