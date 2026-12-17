-- Inscrições de notificação push (Web Push API) por morador.
-- Cada morador pode ter mais de uma inscrição (um por navegador/dispositivo).

create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

create index push_subscriptions_member_id_idx on push_subscriptions (member_id);

alter table push_subscriptions enable row level security;

create policy "Moradores veem as próprias inscrições push"
  on push_subscriptions for select
  using (
    member_id in (
      select id from members where user_id = auth.uid()
    )
  );

create policy "Moradores criam as próprias inscrições push"
  on push_subscriptions for insert
  with check (
    member_id in (
      select id from members where user_id = auth.uid()
    )
  );

create policy "Moradores removem as próprias inscrições push"
  on push_subscriptions for delete
  using (
    member_id in (
      select id from members where user_id = auth.uid()
    )
  );

grant select, insert, delete on push_subscriptions to authenticated;
