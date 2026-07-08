# Gestor de Campanha

Plataforma financeira e política para campanhas eleitorais: acordos políticos, lideranças,
apoiadores, equipes, estruturas, financeiro (contas a pagar/receber), eventos, relatórios,
alertas automáticos e indicadores de eficiência política.

Este repositório está na **Fase 1 (fundação)**: schema do banco, autenticação, permissões por
papel e o layout/dashboard shell. Os CRUDs de cada módulo, o dashboard com dados reais e os
relatórios chegam nas próximas fases — veja [Status do projeto](#status-do-projeto).

## Stack

- [Next.js](https://nextjs.org) 16 (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4
- [Supabase](https://supabase.com) (Postgres + Auth + Storage)
- [Drizzle ORM](https://orm.drizzle.team) + Drizzle Kit (migrations)
- react-hook-form + zod, TanStack Table, Recharts

## Pré-requisitos

- Node.js 20+
- Uma conta e projeto no [Supabase](https://supabase.com) (plano gratuito serve para o MVP)

## 1. Configurar o projeto Supabase

1. Crie um projeto em [supabase.com](https://supabase.com/dashboard).
2. Em **Project Settings > Database > Connect**, copie a *connection string* do **Transaction
   pooler** (porta `6543`).
3. Em **Project Settings > API**, copie a `Project URL`, a `anon public key` e a
   `service_role key`.

## 2. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha `.env.local` com os valores do passo anterior:

- `DATABASE_URL`: connection string do pooler (usada pelo Drizzle)
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`: usadas pelo Supabase Auth no
  client e no server
- `SUPABASE_SERVICE_ROLE_KEY`: **nunca** exposta ao client, usada só pelo script de criação de
  administrador (`db:create-admin`)

## 3. Instalar dependências e rodar as migrations

```bash
npm install
npm run db:migrate
```

Isso roda, em ordem, as duas migrations em `drizzle/`:

- `0000_*.sql`: as 12 tabelas de negócio (lideranças, acordos, apoiadores, equipes, estruturas,
  financeiro, eventos, anexos, alertas, profiles).
- `0001_rls_policies.sql`: Row Level Security por papel, o gatilho que cria automaticamente um
  `profile` (role `consulta`) quando alguém se cadastra, e a proteção contra um usuário comum
  alterar o próprio `role`.

## 4. Criar o primeiro administrador

Todo cadastro novo nasce com o papel mais restrito (`consulta`), por segurança. Promova o
primeiro administrador com:

```bash
npm run db:create-admin -- admin@suacampanha.com.br "senha-forte" "Seu Nome"
```

Esse comando cria o usuário direto no Supabase Auth (via service role) e promove o profile
correspondente para `administrador`. Administradores adicionais podem ser promovidos depois
pela tela de Usuários (quando o módulo estiver pronto) ou por SQL:

```sql
update public.profiles set role = 'administrador' where email = 'outro@suacampanha.com.br';
```

## 5. Popular dados de exemplo (opcional)

```bash
npm run db:seed
```

Cria lideranças, acordos, apoiadores, equipes, estruturas, eventos e lançamentos financeiros
fictícios — incluindo contas vencidas e a vencer em breve, para exercitar os alertas assim que
o módulo existir.

## 6. Rodar em desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Você será redirecionado para `/login`;
entre com o e-mail/senha criados no passo 4.

## Scripts disponíveis

| Comando                 | O que faz                                                        |
| ------------------------ | ----------------------------------------------------------------- |
| `npm run dev`             | Sobe o servidor de desenvolvimento                                |
| `npm run build` / `start` | Build e start de produção                                         |
| `npm run lint`            | ESLint                                                            |
| `npm run db:generate`     | Gera uma nova migration a partir de mudanças em `src/db/schema/*` |
| `npm run db:migrate`      | Aplica as migrations pendentes no banco configurado em `DATABASE_URL` |
| `npm run db:push`         | Aplica o schema diretamente sem gerar migration (só para prototipagem local) |
| `npm run db:studio`       | Abre o Drizzle Studio para inspecionar o banco                    |
| `npm run db:seed`         | Popula dados fictícios                                            |
| `npm run db:create-admin` | Cria/promove o primeiro usuário administrador                     |

## Arquitetura

```
src/
  app/
    login/            rota pública de autenticação
    (app)/            rotas protegidas (sidebar + topbar), uma pasta por módulo
      liderancas/      page.tsx (lista), novo/, [id]/editar/, actions.ts, schema.ts, form.tsx,
                       <modulo>-table.tsx (client component com as colunas do DataTable)
      acordos/         mesmo padrão de liderancas/, exibe indicadores calculados na listagem
      apoiadores/      mesmo padrão, com filtros por status/origem
      equipes/         mesmo padrão, com self-join para nome do supervisor na listagem
      estruturas/      mesmo padrão, com filtro por tipo/status
  components/
    ui/               primitivos (button, input, select, card...)
    layout/            sidebar, topbar, navegação, placeholder de módulo, banner de erro
    dashboard/          cards e blocos do dashboard
    data/               DataTable (TanStack Table), Pagination e ListFilters reusados por todo CRUD
  db/
    schema/            um arquivo por domínio, ver abaixo
    index.ts            client Drizzle (conexão Postgres direta)
    seed.ts, create-admin.ts
  lib/
    auth/permissions.ts autorização por papel usada nas páginas/server actions
    supabase/           clients Supabase (browser, server, middleware/proxy)
    indicadores.ts       fórmulas do Índice de Eficiência Política e indicadores de acordo
    db-errors.ts         helper para detectar violação de FK e dar mensagem amigável no delete
drizzle/                 migrations SQL geradas + policies de RLS
```

### Banco de dados

Doze tabelas em `src/db/schema/`, uma por domínio (`liderancas.ts`, `acordos.ts`,
`apoiadores.ts`, `equipes.ts`, `estruturas.ts`, `financeiro.ts` — contas a pagar/receber —,
`eventos.ts`, `anexos.ts`, `alertas.ts`, `profiles.ts`), mais os enums em `enums.ts`.

Decisões relevantes:

- **Sem multi-tenant**: schema pensado para uma única campanha. Se no futuro isso precisar virar
  SaaS multi-cliente, toda tabela vai precisar de uma coluna de organização + RLS por
  organização — é uma migração maior, não incremental.
- **Contas a pagar como fonte da verdade de parcelas**: "datas previstas de pagamento" de um
  acordo e "datas de pagamento" de uma contratação de equipe não são colunas à parte — cada
  parcela é um registro em `contas_pagar` com `vinculoTipo`/`vinculoId` apontando para o
  acordo/equipe/estrutura/evento de origem. Evita duplicar a mesma informação em dois lugares.
- **Campos derivados não são colunas**: "apoiadores cadastrados" de um acordo, "valor total
  investido" de uma liderança etc. são calculados por query (contagem/soma), não armazenados —
  a fonte da verdade é sempre a tabela relacionada.
- **`anexos` e o `vinculoId` de `contas_pagar` são polimórficos** (apontam para tabelas
  diferentes conforme o tipo), por isso não têm FK real no Postgres — a integridade é garantida
  na camada de aplicação.

### Autenticação e permissões (duas camadas)

1. **RLS no Postgres** (`drizzle/0001_rls_policies.sql`): protege os dados caso sejam acessados
   via Supabase client/API pública (ex.: um app mobile futuro). Baseada numa função
   `current_profile_role()` que lê `auth.uid()` e o `role` do profile.
2. **Autorização na aplicação** (`src/lib/auth/permissions.ts`): a conexão Drizzle usa a
   connection string do Postgres diretamente (não passa pelo PostgREST), então **não** é
   filtrada pelas policies de RLS automaticamente. Por isso cada página/server action do
   Next.js chama `requireModuleAccess("<módulo>")` antes de ler/escrever dados. Essa é a camada
   que efetivamente decide o que cada papel pode ver e fazer.

Papéis e acesso (ver `MODULE_ACCESS` em `src/lib/auth/permissions.ts` para o detalhe exato):

| Papel                     | Acesso                                                         |
| -------------------------- | --------------------------------------------------------------- |
| `administrador`             | Tudo                                                             |
| `coordenador_financeiro`    | Financeiro, Equipes, Estruturas, Dashboard, Relatórios           |
| `coordenador_politico`      | Acordos, Lideranças, Apoiadores, Eventos, Equipes, Estruturas, Relatórios |
| `operador`                  | Cadastra/edita dados básicos nos módulos acima, sem excluir e sem financeiro sensível de exclusão |
| `consulta`                  | Somente leitura em todos os módulos liberados                   |

### Índice de Eficiência Política

Implementado em `src/lib/indicadores.ts` como funções puras (sem acesso a banco), usadas pela
listagem de Acordos Políticos. Resumo da fórmula (0 a 100):

| Componente                         | Peso | Como é calculado                                                    |
| ----------------------------------- | ---- | ---------------------------------------------------------------------- |
| Percentual de entrega                | 35%  | `apoiadoresCadastrados / apoiadoresPrometidos * 100`, limitado a 100   |
| Custo por apoiador (invertido)        | 20%  | 100 se `custoPorApoiador <= R$100`, caindo linearmente até 0 em 3x isso |
| Custo por voto potencial (invertido)  | 15%  | mesma lógica, benchmark de R$15 por voto prometido                     |
| Eventos realizados vs. previstos      | 10%  | `eventosRealizados / eventosPrevistos * 100` (eventos realizados = eventos passados com a liderança do acordo vinculada via `evento_liderancas`) |
| Grau de influência da liderança       | 10%  | `grauInfluencia / 5 * 100`                                              |
| Votos históricos                     | 10%  | `votosHistoricos / 5000 * 100`, saturado em 100                        |

Os benchmarks de custo (R$100/apoiador, R$15/voto) e o teto de votos históricos (5.000) são
constantes no topo do arquivo — ajuste-os conforme a realidade da campanha. `custoPorApoiador`,
`custoPorVotoPotencial` e `percentualEntrega` também são expostos individualmente (são os
indicadores "brutos" pedidos no PRD, antes de virarem parte do índice composto).

### Indicadores de Eventos

Também em `src/lib/indicadores.ts` (`calcularIndicadoresEvento`): custo por presença
(`custoRealizado / publicoPresente`), custo por apoiador cadastrado no evento
(`custoRealizado / apoiadoresCadastradosEvento`) e diferença de orçamento
(`custoRealizado - custoPrevisto`, positivo = estourou o previsto).

## Status do projeto

- [x] Fase 1 — Fundação: Next.js + Tailwind, schema Drizzle completo, migrations, RLS,
      autenticação Supabase, layout com sidebar/topbar por papel, dashboard shell, seed
- [x] Fase 2 — CRUDs: Lideranças, Acordos Políticos (com indicadores calculados), Apoiadores
- [x] Fase 3 — Equipes (com hierarquia de supervisor) e Estruturas
- [x] Fase 4 — Financeiro (Contas a Pagar/Receber, com vínculo polimórfico a
      acordo/equipe/estrutura/evento) e Eventos (com indicadores de custo e lideranças presentes)
- [x] Fase 5 — Dashboard com dados reais + Relatórios (filtros, exportação CSV/PDF) — código
      pronto e verificado por typecheck/lint/build + script isolado de queries; verificação
      completa no navegador pendente (ver nota de instabilidade do Supabase abaixo)
- [ ] Fase 6 — Alertas automáticos + tela de Usuários + polimento

Fases 1–4 foram verificadas de ponta a ponta contra um projeto Supabase real (não só
build/lint/typecheck): login, listagem, criação, edição e exclusão testados no navegador para
todos os oito módulos com CRUD.

### ⚠️ Instabilidade do pooler do Supabase (observada em 2026-07-08)

No meio da verificação da Fase 5, o "Transaction pooler" do projeto começou a falhar
intermitentemente com `PostgresError: canceling statement due to statement timeout` — confirmado
com um teste isolado (`select 1` numa conexão nova, sem nenhum código da aplicação envolvido),
então é um problema do lado do Supabase/infra, não um bug neste código. Chegou a derrubar uma
tentativa de `next build`. Uma tentativa seguinte funcionou. Ajustei `src/db/index.ts` (`max: 5,
idle_timeout: 20, max_lifetime: 60, connect_timeout: 10`) como boa prática de qualquer forma, mas
isso não resolveu completamente a instabilidade — o que confirma que a causa é externa. Se isso
se repetir, verifique o painel do projeto Supabase antes de assumir uma regressão no código.

### Simplificações conhecidas (documentadas, não esquecidas)

- No formulário de Apoiadores, o campo "Acordo político vinculado" lista todos os acordos, sem
  filtrar dinamicamente pelos acordos da liderança selecionada (exigiria JS client-side extra).
- Os contadores "apoiadores vinculados"/"acordos vinculados" na listagem de Lideranças e
  "apoiadores cadastrados"/"eventos realizados" na de Acordos usam subqueries escalares — ótimo
  para o volume de dados de uma campanha, mas se a base crescer muito (dezenas de milhares de
  linhas) vale revisitar com índices dedicados ou colunas materializadas.
- Subqueries correlacionadas (ver `liderancas/page.tsx`, `acordos/page.tsx`) usam nomes de
  tabela/coluna literais em vez de interpolar objetos de coluna do Drizzle — interpolar
  `${tabela.coluna}` dentro de um `sql\`...\`` usado como subquery correlacionada gera uma
  referência sem qualificador de tabela, que o Postgres resolve para a tabela mais interna do
  subquery (mesmo nome de coluna) em vez da tabela externa. Seguir esse padrão em novas queries
  correlacionadas.
- Componentes de tabela (`*-table.tsx`) precisam ser Client Components porque `ColumnDef.cell` é
  função — funções não atravessam a fronteira Server → Client Component como prop (só Server
  Actions atravessam). Os dados (serializáveis) são buscados no `page.tsx` (Server Component) e
  passados como prop para o componente de tabela client-side, que monta as colunas localmente.
- Formulários que chamam uma Server Action diretamente (não via `<form action>`) e tratam erros
  num `try/catch` precisam chamar `unstable_rethrow(error)` do `next/navigation` antes de tratar
  o erro como real — `redirect()`/`notFound()` sinalizam via `error.digest`, não `error.message`.
- `<select multiple>` registrado via `register()` do react-hook-form só funciona para *ler* o
  valor no submit — para pré-selecionar opções ao abrir um formulário de edição é preciso passar
  `defaultValue={array}` explicitamente no elemento `<select>` também (ver `eventos/evento-form.tsx`,
  campo "Lideranças presentes"), porque o `ref` do `register()` não marca `option.selected` sozinho.
- No formulário de Contas a Pagar, o select "Registro vinculado" depende do "Vínculo com"
  selecionado (`watch("vinculoTipo")` filtra a lista de opções) — o reset do valor ao trocar de
  tipo precisa ignorar o primeiro render (`useRef` guard em `conta-pagar-form.tsx`), senão apaga
  o vínculo já preenchido ao abrir a tela de edição.
- O formulário de Eventos sincroniza `evento_liderancas` (M:N) via `db.transaction()`: no create,
  insere as linhas depois do evento; no update, apaga todas e reinsere as selecionadas (mais
  simples que fazer diff, aceitável no volume de uma campanha).
