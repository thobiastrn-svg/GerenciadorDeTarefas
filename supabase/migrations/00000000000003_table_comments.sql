-- Documentação das tabelas (aparece no Table Editor do Supabase).
-- Também serve para confirmar que o deploy automático via GitHub está funcionando.

comment on table public.houses is 'Uma casa/residência compartilhada por moradores.';
comment on table public.members is 'Vínculo entre um usuário do Supabase Auth e uma casa.';
comment on table public.categories is 'Áreas da casa usadas para agrupar tarefas (cozinha, banheiro, ...).';
comment on table public.recurrence_rules is 'Regra de repetição de uma tarefa (diária, semanal, mensal).';
comment on table public.tasks is 'Tarefa doméstica, com categoria, responsável e data de vencimento.';
comment on table public.task_completions is 'Histórico de conclusões de tarefas.';
