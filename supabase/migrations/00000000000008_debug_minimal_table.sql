-- Tabela de teste mínima (será removida depois de usada).
create table public.debug_minimal (
  id uuid primary key default gen_random_uuid(),
  created_by uuid
);

alter table public.debug_minimal enable row level security;

grant select, insert on public.debug_minimal to anon, authenticated;

create policy "debug insert sempre liberado para autenticado"
  on public.debug_minimal for insert
  with check (true);

create policy "debug select sempre liberado"
  on public.debug_minimal for select
  using (true);
