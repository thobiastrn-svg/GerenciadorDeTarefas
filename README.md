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
- `push_subscriptions` — inscrições de notificação push por morador

Todas as tabelas têm Row Level Security: cada morador só acessa os dados
das casas a que pertence.

A próxima ocorrência de uma tarefa recorrente é gerada automaticamente por
um trigger (`handle_task_completion`, ver migração 13) ao marcar a tarefa
atual como concluída — não depende de uma Edge Function nem de cron.

### Lembretes por notificação push

A Edge Function `task-reminder` (`supabase/functions/task-reminder`) roda
diariamente via `pg_cron` (migração 15) e envia um Web Push a cada morador
com tarefa pendente para hoje ou atrasada.

Segredos a configurar manualmente (nunca vão para o repositório, que é
público):

- **Vault** (Project Settings → Vault): segredo `task_reminder_cron_secret`
  com um valor aleatório — usado pelo `pg_cron` para autenticar a chamada.
- **Edge Functions → task-reminder → Secrets**: as mesmas variáveis:
  - `CRON_SECRET` — mesmo valor do segredo acima no Vault
  - `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — par de chaves VAPID (gerado
    com `npx web-push generate-vapid-keys`)
- Secret do repositório no GitHub (para o build do front-end):
  - `VITE_VAPID_PUBLIC_KEY` — a mesma chave pública VAPID

## Deploy

O workflow `.github/workflows/deploy.yml` builda e publica no GitHub Pages
a cada push na branch `main`. Configure os secrets do repositório:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_VAPID_PUBLIC_KEY`

## Próximos passos

- Convite de novos moradores para uma casa existente.
