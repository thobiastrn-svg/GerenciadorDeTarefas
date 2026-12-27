-- Horário (fixo, por casa) em que os lembretes diários de tarefas são
-- enviados. Substitui o horário único e fixo (08:00) que estava
-- hard-coded no agendamento do pg_cron: agora o cron roda a cada hora e
-- a Edge Function task-reminder só manda push pras casas cujo
-- notification_hour bate com a hora local atual (America/Sao_Paulo).

alter table houses
  add column notification_hour smallint not null default 8
    check (notification_hour >= 0 and notification_hour <= 23);

create policy "Moradores atualizam a própria casa"
  on houses for update
  using (id in (select auth_member_house_ids()))
  with check (id in (select auth_member_house_ids()));

grant update on houses to authenticated;
