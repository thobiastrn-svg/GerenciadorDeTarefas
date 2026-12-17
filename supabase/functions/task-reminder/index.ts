// Edge Function disparada diariamente pelo pg_cron (ver migração
// 00000000000015_task_reminder_cron.sql). Busca tarefas pendentes que
// vencem hoje ou já venceram e envia um lembrete via Web Push para cada
// morador responsável que tenha inscrição push cadastrada.
//
// Segredos necessários (Project Settings > Edge Functions > Secrets):
//   CRON_SECRET          mesmo valor cadastrado no Vault (task_reminder_cron_secret)
//   VAPID_PUBLIC_KEY      chave pública VAPID
//   VAPID_PRIVATE_KEY     chave privada VAPID
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já são injetados automaticamente.

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

Deno.serve(async (req) => {
  const cronSecret = Deno.env.get('CRON_SECRET')
  if (!cronSecret || req.headers.get('x-cron-secret') !== cronSecret) {
    return new Response('Unauthorized', { status: 401 })
  }

  const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')
  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!vapidPublicKey || !vapidPrivateKey) {
    return new Response('VAPID keys not configured', { status: 500 })
  }
  webpush.setVapidDetails('mailto:no-reply@example.com', vapidPublicKey, vapidPrivateKey)

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const today = new Date().toISOString().slice(0, 10)

  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id, title, due_date, assigned_to')
    .eq('status', 'pending')
    .lte('due_date', today)
    .not('assigned_to', 'is', null)

  if (tasksError) {
    return new Response(JSON.stringify({ error: tasksError.message }), { status: 500 })
  }

  let sent = 0
  let failed = 0

  for (const task of tasks ?? []) {
    const { data: subscriptions } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('member_id', task.assigned_to)

    const overdue = task.due_date < today
    const payload = JSON.stringify({
      title: overdue ? 'Tarefa atrasada' : 'Tarefa para hoje',
      body: task.title,
    })

    for (const sub of subscriptions ?? []) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
        )
        sent++
      } catch (err) {
        failed++
        // Inscrição expirada/inválida: remove para não tentar de novo.
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await supabase.from('push_subscriptions').delete().eq('id', sub.id)
        }
      }
    }
  }

  return new Response(JSON.stringify({ tasksChecked: tasks?.length ?? 0, sent, failed }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
