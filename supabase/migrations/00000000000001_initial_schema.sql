-- Schema inicial: casas, moradores, categorias, tarefas, recorrência e conclusões.
-- Cada morador só enxerga/altera os dados da(s) casa(s) a que pertence (RLS).

create extension if not exists "pgcrypto";

-- Casas (households)
create table houses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- Moradores: vínculo entre um usuário do Supabase Auth e uma casa
create table members (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now(),
  unique (house_id, user_id)
);

create index members_house_id_idx on members (house_id);
create index members_user_id_idx on members (user_id);

-- Categorias/áreas da casa (cozinha, banheiro, lavanderia, ...)
create table categories (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  name text not null,
  color text not null default '#7c3aed',
  created_at timestamptz not null default now()
);

create index categories_house_id_idx on categories (house_id);

-- Regra de recorrência de uma tarefa (diária, semanal em dias específicos, mensal)
create table recurrence_rules (
  id uuid primary key default gen_random_uuid(),
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly')),
  interval int not null default 1 check (interval > 0),
  -- dias da semana (0 = domingo .. 6 = sábado), usado quando frequency = 'weekly'
  days_of_week smallint[] ,
  -- dia do mês, usado quando frequency = 'monthly'
  day_of_month smallint check (day_of_month between 1 and 31),
  created_at timestamptz not null default now()
);

-- Tarefas
create table tasks (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  category_id uuid references categories (id) on delete set null,
  assigned_to uuid references members (id) on delete set null,
  recurrence_rule_id uuid references recurrence_rules (id) on delete set null,
  title text not null,
  description text,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'done')),
  created_at timestamptz not null default now()
);

create index tasks_house_id_idx on tasks (house_id);
create index tasks_due_date_idx on tasks (due_date);
create index tasks_assigned_to_idx on tasks (assigned_to);
create index tasks_status_idx on tasks (status);

-- Histórico de conclusões (permite reabrir/auditar quem fez o quê e quando)
create table task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks (id) on delete cascade,
  completed_by uuid not null references members (id) on delete cascade,
  completed_at timestamptz not null default now()
);

create index task_completions_task_id_idx on task_completions (task_id);

-- Helper: retorna as casas de que o usuário autenticado faz parte
create or replace function auth_member_house_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select house_id from members where user_id = auth.uid()
$$;

-- Row Level Security

alter table houses enable row level security;
alter table members enable row level security;
alter table categories enable row level security;
alter table recurrence_rules enable row level security;
alter table tasks enable row level security;
alter table task_completions enable row level security;

create policy "Moradores veem a própria casa"
  on houses for select
  using (id in (select auth_member_house_ids()));

create policy "Qualquer usuário autenticado pode criar uma casa"
  on houses for insert
  with check (auth.uid() is not null);

create policy "Moradores veem os outros moradores da própria casa"
  on members for select
  using (house_id in (select auth_member_house_ids()));

create policy "Usuário pode entrar em uma casa como morador"
  on members for insert
  with check (user_id = auth.uid());

create policy "Moradores veem categorias da própria casa"
  on categories for select
  using (house_id in (select auth_member_house_ids()));

create policy "Moradores gerenciam categorias da própria casa"
  on categories for all
  using (house_id in (select auth_member_house_ids()))
  with check (house_id in (select auth_member_house_ids()));

create policy "Moradores veem tarefas da própria casa"
  on tasks for select
  using (house_id in (select auth_member_house_ids()));

create policy "Moradores gerenciam tarefas da própria casa"
  on tasks for all
  using (house_id in (select auth_member_house_ids()))
  with check (house_id in (select auth_member_house_ids()));

create policy "Moradores veem regras de recorrência de tarefas da própria casa"
  on recurrence_rules for select
  using (
    id in (
      select recurrence_rule_id from tasks
      where house_id in (select auth_member_house_ids())
        and recurrence_rule_id is not null
    )
  );

create policy "Moradores criam regras de recorrência"
  on recurrence_rules for insert
  with check (auth.uid() is not null);

create policy "Moradores veem conclusões de tarefas da própria casa"
  on task_completions for select
  using (
    task_id in (
      select id from tasks where house_id in (select auth_member_house_ids())
    )
  );

create policy "Moradores registram conclusão de tarefas da própria casa"
  on task_completions for insert
  with check (
    task_id in (
      select id from tasks where house_id in (select auth_member_house_ids())
    )
  );
