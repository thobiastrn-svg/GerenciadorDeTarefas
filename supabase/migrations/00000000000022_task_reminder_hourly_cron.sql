-- Troca o agendamento fixo de uma vez por dia (08:00) por uma checagem a
-- cada hora. A Edge Function task-reminder agora decide, a cada chamada,
-- quais casas devem receber lembrete nesse momento, com base no
-- notification_hour configurável de cada casa (ver migração
-- 00000000000021_house_notification_hour.sql).

select cron.unschedule('task-reminder-daily');

select cron.schedule(
  'task-reminder-hourly',
  '0 * * * *', -- todo início de hora (checagem; o filtro por horário é feito na função)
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
