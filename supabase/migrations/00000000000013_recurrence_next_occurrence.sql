-- Ao marcar uma tarefa recorrente como concluída, gera automaticamente a
-- próxima ocorrência e registra a conclusão no histórico.
create or replace function public.handle_task_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rule recurrence_rules;
  next_due date;
  completer_id uuid;
begin
  if NEW.status = 'done' and OLD.status is distinct from 'done' then
    select id into completer_id
    from members
    where house_id = NEW.house_id and user_id = auth.uid();

    if completer_id is not null then
      insert into task_completions (task_id, completed_by)
      values (NEW.id, completer_id);
    end if;

    if NEW.recurrence_rule_id is not null then
      select * into rule from recurrence_rules where id = NEW.recurrence_rule_id;

      next_due := case rule.frequency
        when 'daily' then NEW.due_date + make_interval(days => rule.interval)
        when 'weekly' then NEW.due_date + make_interval(weeks => rule.interval)
        when 'monthly' then NEW.due_date + make_interval(months => rule.interval)
      end;

      insert into tasks (house_id, category_id, assigned_to, recurrence_rule_id, title, description, due_date, status)
      values (NEW.house_id, NEW.category_id, NEW.assigned_to, NEW.recurrence_rule_id, NEW.title, NEW.description, next_due, 'pending');
    end if;
  end if;

  return NEW;
end;
$$;

create trigger trg_handle_task_completion
  after update on public.tasks
  for each row
  execute function public.handle_task_completion();
