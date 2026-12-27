-- Código de convite por casa, para outros moradores entrarem na mesma casa
-- e compartilharem as tarefas (sem precisar expor o house_id cru).

alter table houses add column invite_code text unique;

-- Gera um código para casas já existentes (criadas antes desta migração).
update houses
set invite_code = upper(substr(md5(random()::text || id::text), 1, 6))
where invite_code is null;

alter table houses alter column invite_code set not null;

-- create_house passa a gerar também o código de convite da casa.
create or replace function public.create_house(house_name text, member_display_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  new_house houses;
  new_code text;
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  new_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  insert into houses (name, invite_code) values (house_name, new_code) returning * into new_house;
  insert into members (house_id, user_id, display_name)
  values (new_house.id, auth.uid(), member_display_name);

  return to_jsonb(new_house);
end;
$$;

grant execute on function public.create_house(text, text) to authenticated;

-- Entrar em uma casa existente a partir do código de convite.
create or replace function public.join_house(invite_code text, member_display_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  target_house houses;
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  select * into target_house from houses where houses.invite_code = upper(join_house.invite_code);

  if target_house.id is null then
    raise exception 'Código de convite inválido';
  end if;

  insert into members (house_id, user_id, display_name)
  values (target_house.id, auth.uid(), member_display_name)
  on conflict (house_id, user_id) do update set display_name = excluded.display_name;

  return to_jsonb(target_house);
end;
$$;

grant execute on function public.join_house(text, text) to authenticated;

-- Moradores precisam ver o invite_code da própria casa (já cobertos pela
-- policy de select existente em houses, que libera as colunas inteiras).
