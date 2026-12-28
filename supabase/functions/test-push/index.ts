// Edge Function chamada pelo app (Perfil > Ativar notificações > botão de
// teste) para mandar uma notificação push imediata para o próprio usuário,
// sem depender do cron do task-reminder. Se o morador tiver uma tarefa
// pendente atrasada/pra hoje, manda o teste com o título real dela (mesmo
// formato do lembrete de verdade); senão, manda uma mensagem genérica.
//
// Precisa do cabeçalho Authorization com o JWT do próprio usuário.
// verify_jwt=false (ver config.toml): o preflight CORS (OPTIONS) do
// navegador não envia Authorization, então a verificação é feita aqui
// dentro em vez de na borda, senão o preflight cai com 401.
// Segredos necessários (os mesmos já usados pelo task-reminder):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já são injetados automaticamente.

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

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
  const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')
  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!vapidPublicKey || !vapidPrivateKey) {
    return new Response('VAPID keys not configured', { status: 500, headers: corsHeaders })
  }
  webpush.setVapidDetails('mailto:no-reply@example.com', vapidPublicKey, vapidPrivateKey)

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  })
  const {
    data: { user },
    error: userError,
  } = await callerClient.auth.getUser()

  if (userError || !user) {
    console.error('test-push: falha ao validar usuário', userError)
    return new Response(`Unauthorized: ${userError?.message ?? 'sem usuário'}`, {
      status: 401,
      headers: corsHeaders,
    })
  }

  const admin = createClient(supabaseUrl, serviceRoleKey)

  const { data: memberRows, error: membersError } = await admin
    .from('members')
    .select('id')
    .eq('user_id', user.id)
  if (membersError) {
    return new Response(membersError.message, { status: 500, headers: corsHeaders })
  }

  const memberIds = (memberRows ?? []).map((m) => m.id)
  if (memberIds.length === 0) {
    return new Response(JSON.stringify({ sent: 0, failed: 0, reason: 'sem casa' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const { data: subscriptions, error: subsError } = await admin
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .in('member_id', memberIds)
  if (subsError) {
    return new Response(subsError.message, { status: 500, headers: corsHeaders })
  }

  // Usa o mesmo formato de mensagem do lembrete real (task-reminder): se o
  // morador tiver uma tarefa pendente atrasada/pra hoje, o teste mostra
  // exatamente como aquela notificação chegaria.
  // "Hoje" em horário de Brasília (UTC-3, sem horário de verão desde 2019),
  // não em UTC — senão à noite já contaria como o dia seguinte.
  const today = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10)
  const { data: dueTask } = await admin
    .from('tasks')
    .select('title, due_date')
    .in('assigned_to', memberIds)
    .eq('status', 'pending')
    .lte('due_date', today)
    .order('due_date', { ascending: true })
    .limit(1)
    .maybeSingle()

  const payload = dueTask
    ? JSON.stringify({
        title: dueTask.due_date < today ? 'Tarefa atrasada' : 'Tarefa para hoje',
        body: dueTask.title,
      })
    : JSON.stringify({
        title: 'Notificação de teste',
        body: 'Você não tem tarefas atrasadas ou pra hoje agora, mas se está vendo isso, as notificações estão funcionando! 🎉',
      })

  let sent = 0
  let failed = 0
  for (const sub of subscriptions ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload,
      )
      sent++
    } catch (err) {
      failed++
      if ((err as { statusCode?: number })?.statusCode === 404 || (err as { statusCode?: number })?.statusCode === 410) {
        await admin.from('push_subscriptions').delete().eq('id', sub.id)
      }
    }
  }

  return new Response(JSON.stringify({ sent, failed }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
