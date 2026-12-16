# Gerenciador de Tarefas Domésticas

PWA para organizar as tarefas de casa entre os moradores: quem faz o quê,
quando, e com que frequência.

## Stack

- **React 19 + TypeScript + Vite** — interface
- **Tailwind CSS 4** — estilos
- **React Router 7** — navegação
- **vite-plugin-pwa** — app instalável, funciona offline, recebe notificações
- **Supabase** — Postgres (com RLS por casa), Auth, Edge Functions e Web Push
- **GitHub Pages + GitHub Actions** — publicação automática a cada push na `main`

## Desenvolvimento

```bash
npm install
cp .env.example .env   # preencha com as credenciais do seu projeto Supabase
npm run dev
```

## Banco de dados (Supabase)

O schema inicial está em `supabase/migrations/`. Para aplicar num projeto
Supabase:

```bash
npx supabase link --project-ref <seu-project-ref>
npx supabase db push
```

Depois de aplicar, gere os tipos TypeScript atualizados:

```bash
npx supabase gen types typescript --project-id <seu-project-ref> > src/lib/database.types.ts
```

### Modelo de dados

- `houses` — cada casa/residência
- `members` — moradores vinculados a uma casa (via Supabase Auth)
- `categories` — áreas da casa (cozinha, banheiro, lavanderia...)
- `tasks` — tarefas, com categoria, responsável e data de vencimento
- `recurrence_rules` — regras de recorrência (diária, semanal, mensal)
- `task_completions` — histórico de conclusões

Todas as tabelas têm Row Level Security: cada morador só acessa os dados
das casas a que pertence.

## Deploy

O workflow `.github/workflows/deploy.yml` builda e publica no GitHub Pages
a cada push na branch `main`. Configure os secrets do repositório:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Próximos passos

- Edge Functions para gerar as próximas ocorrências de tarefas recorrentes
  e enviar lembretes (Web Push), seguindo o padrão usado no app Livraria
  (`cover-fetch` / `reading-reminder` + `pg_cron` + Vault).
- Convite de novos moradores para uma casa existente.
