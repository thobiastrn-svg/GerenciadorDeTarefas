-- Correção pontual de dados: o bug de "hoje" calculado em UTC (corrigido
-- no código nesta mesma leva de mudanças) fez tarefas criadas à noite
-- (horário de Brasília) ficarem gravadas com due_date um dia à frente do
-- que deveriam (27/12 virou 28/12). Aqui só a casa afetada é corrigida,
-- voltando a data dessas tarefas pendentes em 1 dia.

update tasks
set due_date = due_date - 1
where due_date = '2026-12-28'
  and status = 'pending'
  and house_id = (select id from houses where name = 'Barruga''s Familly');
