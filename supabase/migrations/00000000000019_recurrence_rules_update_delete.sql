-- Faltavam policies de UPDATE e DELETE em recurrence_rules: só existiam
-- SELECT e INSERT, então editar a recorrência de uma tarefa (ou trocá-la
-- para "não repete", o que apaga a regra) falhava silenciosamente.
-- Mesmo nível de permissividade da policy de INSERT já existente (sem
-- recorte por casa, pois a tabela não tem house_id).

create policy "Moradores atualizam regras de recorrência"
  on recurrence_rules for update
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "Moradores apagam regras de recorrência"
  on recurrence_rules for delete
  using (auth.uid() is not null);
