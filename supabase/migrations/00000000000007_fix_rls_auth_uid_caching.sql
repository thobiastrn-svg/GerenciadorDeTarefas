-- Corrige policies que chamavam auth.uid() "cru": o plano da RLS pode
-- cachear o resultado de forma inconsistente com o connection pooler.
-- A prática recomendada pelo Supabase é envolver em (select auth.uid()).
-- https://supabase.com/docs/guides/database/postgres/row-level-security#calling-functions-with-select

create or replace function public.auth_member_house_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select house_id from members where user_id = (select auth.uid())
$$;

alter policy "Qualquer usuário autenticado pode criar uma casa"
  on public.houses
  with check ((select auth.uid()) is not null);

alter policy "Usuário pode entrar em uma casa como morador"
  on public.members
  with check (user_id = (select auth.uid()));

alter policy "Moradores criam regras de recorrência"
  on public.recurrence_rules
  with check ((select auth.uid()) is not null);
