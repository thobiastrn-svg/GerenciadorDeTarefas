-- O app agora faz upsert (on conflict por endpoint) em push_subscriptions
-- para "religar" uma inscrição do navegador que já existia a um morador
-- atual, caso o registro antigo tenha sido apagado (ex: casa recriada).
-- Faltava a policy de UPDATE e o grant correspondente.

create policy "Moradores atualizam as próprias inscrições push"
  on push_subscriptions for update
  using (
    member_id in (
      select id from members where user_id = auth.uid()
    )
  )
  with check (
    member_id in (
      select id from members where user_id = auth.uid()
    )
  );

grant update on push_subscriptions to authenticated;
