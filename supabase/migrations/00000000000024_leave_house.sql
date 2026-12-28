-- Faltava um jeito de sair de uma casa sem precisar excluir a conta
-- inteira (ex: morador se mudou, mas quer continuar usando o app em
-- outra casa). Precisa de policy de DELETE em members (sair) e em
-- houses (apagar a casa quando o morador que sai é o único).

create policy "Morador sai da própria casa"
  on members for delete
  using (user_id = auth.uid());

create policy "Moradores apagam a própria casa"
  on houses for delete
  using (id in (select auth_member_house_ids()));
