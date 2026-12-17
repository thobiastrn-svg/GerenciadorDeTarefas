-- Agenda o disparo diário da Edge Function "task-reminder" (lembretes de
-- tarefas via Web Push) usando pg_cron + pg_net.
--
-- O segredo usado para autenticar a chamada (comparado pela Edge Function
-- contra a variável de ambiente CRON_SECRET) fica no Vault, sob o nome
-- 'task_reminder_cron_secret'. Ele NÃO é criado aqui: precisa ser
-- cadastrado manualmente pelo painel do Supabase (Project Settings > Vault),
-- já que este repositório é público e o valor não pode ir no código.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'task-reminder-daily',
  '0 11 * * *', -- 08:00 (America/Sao_Paulo, UTC-3) todos os dias
  $$
  select net.http_post(
    url := 'https://jthmavqzqjjkagwbphdl.supabase.co/functions/v1/task-reminder',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (
        select decrypted_secret from vault.decrypted_secrets
        where name = 'task_reminder_cron_secret'
      )
    ),
    body := '{}'::jsonb
  )
  $$
);
