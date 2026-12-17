-- Função temporária de diagnóstico (será removida depois de usada).
create or replace function public.debug_policies(table_name text)
returns setof jsonb
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select jsonb_build_object(
    'policyname', policyname,
    'cmd', cmd,
    'roles', roles,
    'qual', qual,
    'with_check', with_check
  )
  from pg_policies
  where tablename = table_name
$$;

grant execute on function public.debug_policies(text) to anon, authenticated;
