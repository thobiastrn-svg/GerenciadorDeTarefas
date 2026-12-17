alter policy "debug insert sempre liberado para autenticado"
  on public.debug_minimal
  with check ((select auth.uid()) is not null);
