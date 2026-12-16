-- Concede os privilégios de tabela exigidos pelo PostgREST (o RLS restringe
-- quais linhas, mas o GRANT básico também precisa existir para os papéis
-- anon/authenticated).

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.houses,
  public.members,
  public.categories,
  public.recurrence_rules,
  public.tasks,
  public.task_completions
to anon, authenticated;

grant execute on function public.auth_member_house_ids() to anon, authenticated;
