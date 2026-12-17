-- Remove os objetos temporários de diagnóstico criados durante os testes.
drop function if exists public.debug_auth();
drop function if exists public.debug_policies(text);
drop function if exists public.debug_insert_house(text);
drop table if exists public.debug_minimal;
