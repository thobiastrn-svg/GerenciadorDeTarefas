-- Função temporária de diagnóstico (será removida depois de usada).
create or replace function public.debug_insert_house(house_name text)
returns jsonb
language plpgsql
security invoker
as $$
declare
  result jsonb;
begin
  insert into public.houses (name) values (house_name)
  returning to_jsonb(houses.*) into result;
  return result;
exception when others then
  return jsonb_build_object('error', SQLERRM, 'state', SQLSTATE, 'uid', auth.uid());
end;
$$;

grant execute on function public.debug_insert_house(text) to anon, authenticated;
