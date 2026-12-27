// Edge Function chamada pelo app (Perfil > Excluir conta) para apagar a
// conta do usuário autenticado e tudo que depende dela:
//   - Se ele for o único morador de uma casa, a casa inteira é apagada
//     (categorias, tarefas e inscrições push caem em cascata).
//   - Se dividir a casa com outros moradores, só o vínculo dele é removido
//     (tarefas atribuídas a ele voltam a ficar sem responsável).
//   - Por fim, a conta de autenticação é apagada.
//
// Precisa do cabeçalho Authorization com o JWT do próprio usuário.
// verify_jwt=false (ver config.toml): o preflight CORS (OPTIONS) do
// navegador não envia Authorization, então a verificação é feita aqui
// dentro em vez de na borda, senão o preflight cai com 401.
// O JWT é validado chamando auth.getUser(token) com o token explícito
// (em vez de depender de um header global no client), que é a forma
// confiável recomendada pela própria Supabase dentro de Edge Functions.
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já são injetados automaticamente.

import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response('Unauthorized', { status: 401, headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

  const callerClient = createClient(supabaseUrl, anonKey)
  const token = authHeader.replace(/^Bearer\s+/i, '')
  const {
    data: { user },
    error: userError,
  } = await callerClient.auth.getUser(token)

  if (userError || !user) {
    console.error('delete-account: falha ao validar usuário', userError)
    return new Response(`Unauthorized: ${userError?.message ?? 'sem usuário'}`, {
      status: 401,
      headers: corsHeaders,
    })
  }

  const admin = createClient(supabaseUrl, serviceRoleKey)

  const { data: memberships, error: membershipsError } = await admin
    .from('members')
    .select('house_id')
    .eq('user_id', user.id)

  if (membershipsError) {
    return new Response(membershipsError.message, { status: 500, headers: corsHeaders })
  }

  for (const { house_id } of memberships ?? []) {
    const { count } = await admin
      .from('members')
      .select('id', { count: 'exact', head: true })
      .eq('house_id', house_id)

    if ((count ?? 0) <= 1) {
      // Único morador: apaga a casa inteira (categorias/tarefas/membros em cascata).
      await admin.from('houses').delete().eq('id', house_id)
    }
  }

  // Remove a conta de autenticação. O vínculo de membro remanescente (se a
  // casa tinha outros moradores) é removido em cascata por user_id.
  const { error: deleteUserError } = await admin.auth.admin.deleteUser(user.id)
  if (deleteUserError) {
    return new Response(deleteUserError.message, { status: 500, headers: corsHeaders })
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
