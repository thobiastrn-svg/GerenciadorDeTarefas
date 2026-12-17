-- Limpa os dados de teste criados durante o diagnóstico de RLS.
-- Seguro: ainda não há usuários reais usando o app em produção.
truncate table
  public.task_completions,
  public.tasks,
  public.recurrence_rules,
  public.categories,
  public.members,
  public.houses
restart identity cascade;
