-- Cria a casa e já vincula o criador como membro, atomicamente.
-- Necessário porque, no momento da criação, o usuário ainda não é
-- membro da casa, então a policy de SELECT esconderia a linha recém
-- criada (problema de "ovo e galinha" do RLS). Como a função roda como
-- SECURITY DEFINER (dono da tabela), ela não é afetada pelo RLS.
create or replace function public.create_house(house_name text, member_display_name text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  new_house houses;
begin
  if auth.uid() is null then
    raise exception 'Usuário não autenticado';
  end if;

  insert into houses (name) values (house_name) returning * into new_house;

  insert into members (house_id, user_id, display_name)
  values (new_house.id, auth.uid(), member_display_name);

  return to_jsonb(new_house);
end;
$$;

grant execute on function public.create_house(text, text) to authenticated;
