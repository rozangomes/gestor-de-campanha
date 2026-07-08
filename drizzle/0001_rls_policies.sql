-- =============================================================================
-- RLS (Row Level Security) e provisionamento de perfis
-- =============================================================================
-- Camada de defesa em profundidade: protege os dados caso sejam acessados via
-- Supabase client / PostgREST (ex.: leituras client-side, apps futuros). A
-- aplicação Next.js usa uma conexão Postgres direta (Drizzle) para os server
-- actions e, por padrão, essa conexão NÃO respeita RLS (ela não passa pelo
-- PostgREST, então não carrega o JWT do usuário). Por isso a autorização
-- "de verdade" para os server actions é feita em src/lib/auth/permissions.ts,
-- consultando o profile do usuário autenticado antes de rodar qualquer query.
-- Estas policies existem para o caso de qualquer client-side/API direta.
--
-- Matriz de papéis (ver PRD, item 11):
--   administrador          -> acesso total
--   coordenador_financeiro -> financeiro (contas_pagar, contas_receber), dashboard, relatórios
--   coordenador_politico   -> acordos, liderancas, apoiadores, eventos, relatórios políticos
--   operador               -> cadastra/edita dados básicos (sem excluir, sem financeiro sensível)
--   consulta               -> somente leitura em tudo
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helper: role do usuário autenticado, lido de public.profiles via auth.uid()
-- -----------------------------------------------------------------------------
create or replace function public.current_profile_role()
returns user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- -----------------------------------------------------------------------------
-- Provisionamento automático de profile no signup (role padrão = 'consulta',
-- o princípio de menor privilégio; promova o primeiro admin manualmente).
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)),
    new.email,
    'consulta'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Protege profiles.role e profiles.ativo: só administrador pode alterar.
-- -----------------------------------------------------------------------------
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.current_profile_role() is distinct from 'administrador'
     and (new.role is distinct from old.role or new.ativo is distinct from old.ativo) then
    raise exception 'Apenas administradores podem alterar role ou ativo de um perfil.';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- =============================================================================
-- profiles
-- =============================================================================
alter table public.profiles enable row level security;

create policy "profiles_select" on public.profiles
for select using (
  id = auth.uid() or public.current_profile_role() = 'administrador'
);

create policy "profiles_update" on public.profiles
for update using (
  id = auth.uid() or public.current_profile_role() = 'administrador'
);

create policy "profiles_insert_admin" on public.profiles
for insert with check (
  public.current_profile_role() = 'administrador'
);

create policy "profiles_delete_admin" on public.profiles
for delete using (
  public.current_profile_role() = 'administrador'
);

-- =============================================================================
-- Módulo político: liderancas, acordos_politicos, apoiadores, eventos, evento_liderancas
-- =============================================================================
alter table public.liderancas enable row level security;
alter table public.acordos_politicos enable row level security;
alter table public.apoiadores enable row level security;
alter table public.eventos enable row level security;
alter table public.evento_liderancas enable row level security;

create policy "liderancas_select" on public.liderancas for select using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador', 'consulta')
);
create policy "liderancas_insert" on public.liderancas for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "liderancas_update" on public.liderancas for update using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "liderancas_delete" on public.liderancas for delete using (
  public.current_profile_role() in ('administrador', 'coordenador_politico')
);

create policy "acordos_select" on public.acordos_politicos for select using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador', 'consulta')
);
create policy "acordos_insert" on public.acordos_politicos for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "acordos_update" on public.acordos_politicos for update using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "acordos_delete" on public.acordos_politicos for delete using (
  public.current_profile_role() in ('administrador', 'coordenador_politico')
);

create policy "apoiadores_select" on public.apoiadores for select using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador', 'consulta')
);
create policy "apoiadores_insert" on public.apoiadores for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "apoiadores_update" on public.apoiadores for update using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "apoiadores_delete" on public.apoiadores for delete using (
  public.current_profile_role() in ('administrador', 'coordenador_politico')
);

create policy "eventos_select" on public.eventos for select using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador', 'consulta')
);
create policy "eventos_insert" on public.eventos for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "eventos_update" on public.eventos for update using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "eventos_delete" on public.eventos for delete using (
  public.current_profile_role() in ('administrador', 'coordenador_politico')
);

create policy "evento_liderancas_select" on public.evento_liderancas for select using (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador', 'consulta')
);
create policy "evento_liderancas_insert" on public.evento_liderancas for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_politico', 'operador')
);
create policy "evento_liderancas_delete" on public.evento_liderancas for delete using (
  public.current_profile_role() in ('administrador', 'coordenador_politico')
);

-- =============================================================================
-- Estruturas e equipes: compartilhadas entre financeiro e político (custo + operação)
-- =============================================================================
alter table public.estruturas enable row level security;
alter table public.equipes enable row level security;

create policy "estruturas_select" on public.estruturas for select using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'coordenador_politico', 'operador', 'consulta')
);
create policy "estruturas_insert" on public.estruturas for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "estruturas_update" on public.estruturas for update using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "estruturas_delete" on public.estruturas for delete using (
  public.current_profile_role() = 'administrador'
);

create policy "equipes_select" on public.equipes for select using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'coordenador_politico', 'operador', 'consulta')
);
create policy "equipes_insert" on public.equipes for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "equipes_update" on public.equipes for update using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "equipes_delete" on public.equipes for delete using (
  public.current_profile_role() = 'administrador'
);

-- =============================================================================
-- Financeiro: contas_pagar, contas_receber
-- =============================================================================
alter table public.contas_pagar enable row level security;
alter table public.contas_receber enable row level security;

create policy "contas_pagar_select" on public.contas_pagar for select using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador', 'consulta')
);
create policy "contas_pagar_insert" on public.contas_pagar for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "contas_pagar_update" on public.contas_pagar for update using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "contas_pagar_delete" on public.contas_pagar for delete using (
  public.current_profile_role() = 'administrador'
);

create policy "contas_receber_select" on public.contas_receber for select using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador', 'consulta')
);
create policy "contas_receber_insert" on public.contas_receber for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "contas_receber_update" on public.contas_receber for update using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'operador')
);
create policy "contas_receber_delete" on public.contas_receber for delete using (
  public.current_profile_role() = 'administrador'
);

-- =============================================================================
-- Anexos: leitura ampla (qualquer papel autenticado), escrita por quem cadastra dados
-- =============================================================================
alter table public.anexos enable row level security;

create policy "anexos_select" on public.anexos for select using (
  public.current_profile_role() is not null
);
create policy "anexos_insert" on public.anexos for insert with check (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'coordenador_politico', 'operador')
);
create policy "anexos_delete" on public.anexos for delete using (
  public.current_profile_role() = 'administrador'
);

-- =============================================================================
-- Alertas: gerados por job de background (service role, que ignora RLS);
-- usuários só leem e marcam como resolvido dentro do próprio domínio.
-- =============================================================================
alter table public.alertas enable row level security;

create policy "alertas_select" on public.alertas for select using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'coordenador_politico', 'consulta')
);
create policy "alertas_update" on public.alertas for update using (
  public.current_profile_role() in ('administrador', 'coordenador_financeiro', 'coordenador_politico')
);
create policy "alertas_insert_admin" on public.alertas for insert with check (
  public.current_profile_role() = 'administrador'
);
create policy "alertas_delete_admin" on public.alertas for delete using (
  public.current_profile_role() = 'administrador'
);
