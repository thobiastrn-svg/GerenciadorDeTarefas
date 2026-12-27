-- As Edge Functions (task-reminder, delete-account) usam um client "admin"
-- com a service role key. BYPASSRLS já ignora as policies de RLS, mas o
-- PostgREST ainda exige o GRANT básico de tabela — sem isso, qualquer
-- select/insert/update/delete feito pelo service_role falha com
-- "permission denied for table ...". A migração 00000000000002_grants.sql
-- só tinha concedido isso para anon/authenticated; faltava o service_role.

grant usage on schema public to service_role;

grant select, insert, update, delete on
  public.houses,
  public.members,
  public.categories,
  public.recurrence_rules,
  public.tasks,
  public.task_completions,
  public.push_subscriptions
to service_role;
