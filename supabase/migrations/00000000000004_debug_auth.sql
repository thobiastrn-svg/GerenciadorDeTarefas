-- Função temporária de diagnóstico (será removida depois de usada).
create or replace function public.debug_auth()
returns jsonb
language sql
stable
security invoker
as $$
  select jsonb_build_object(
    'uid', auth.uid(),
    'role', current_setting('role', true),
    'jwt_claims', current_setting('request.jwt.claims', true)
  )
$$;

grant execute on function public.debug_auth() to anon, authenticated;
