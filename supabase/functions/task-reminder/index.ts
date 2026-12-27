// Edge Function disparada a cada hora pelo pg_cron (ver migração
// 00000000000022_task_reminder_hourly_cron.sql). A cada chamada, decide
// quais casas devem receber lembrete agora com base no notification_hour
// configurável de cada casa (ver migração
// 00000000000021_house_notification_hour.sql) e manda um lembrete via Web
// Push pra cada morador responsável por uma tarefa pendente que vence hoje
// ou já venceu.
//
// Segredos necessários (Project Settings > Edge Functions > Secrets):
//   CRON_SECRET          mesmo valor cadastrado no Vault (task_reminder_cron_secret)
//   VAPID_PUBLIC_KEY      chave pública VAPID
//   VAPID_PRIVATE_KEY     chave privada VAPID
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já são injetados automaticamente.

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

// Brasil não tem mais horário de verão desde 2019: offset fixo de -3h.
const BRT_OFFSET_HOURS = -3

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

  const now = new Date()
  const brtHour = (now.getUTCHours() + BRT_OFFSET_HOURS + 24) % 24
  const today = new Date(now.getTime() + BRT_OFFSET_HOURS * 3600 * 1000).toISOString().slice(0, 10)

  const { data: houses, error: housesError } = await supabase
    .from('houses')
    .select('id')
    .eq('notification_hour', brtHour)

  if (housesError) {
    return new Response(JSON.stringify({ error: housesError.message }), { status: 500 })
  }

  const houseIds = (houses ?? []).map((h) => h.id)
  if (houseIds.length === 0) {
    return new Response(JSON.stringify({ housesAtThisHour: 0, tasksChecked: 0, sent: 0, failed: 0 }), {
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('id, title, due_date, assigned_to')
    .in('house_id', houseIds)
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

  return new Response(
    JSON.stringify({ housesAtThisHour: houseIds.length, tasksChecked: tasks?.length ?? 0, sent, failed }),
    { headers: { 'Content-Type': 'application/json' } },
  )
})
