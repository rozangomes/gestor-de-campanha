-- protect_profile_role() bloqueava até updates feitos por conexões diretas ao Postgres (nosso
-- próprio Drizzle, scripts de seed/create-admin, migrations) porque nelas auth.uid() é NULL —
-- sem contexto de JWT/PostgREST — então current_profile_role() também retornava NULL, que é
-- "distinct from" administrador, disparando a exceção mesmo para operações legítimas do servidor.
--
-- Correção: auth.uid() IS NULL só acontece fora do fluxo autenticado via PostgREST (ou seja, é
-- a própria aplicação/scripts confiáveis rodando com a connection string direta), então nesse
-- caso a alteração é permitida. A checagem de authorização "de verdade" para esses casos já é
-- feita em src/lib/auth/permissions.ts, não por este trigger.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and public.current_profile_role() is distinct from 'administrador'
     and (new.role is distinct from old.role or new.ativo is distinct from old.ativo) then
    raise exception 'Apenas administradores podem alterar role ou ativo de um perfil.';
  end if;
  return new;
end;
$$;
