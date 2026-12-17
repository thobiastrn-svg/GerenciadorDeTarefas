import { useCallback, useEffect, useState } from 'react'

import { supabase } from '../lib/supabase'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

export function usePushNotifications(memberId: string | null) {
  const [supported] = useState(
    () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
  )
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : 'denied',
  )
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    if (!supported || !memberId) return
    navigator.serviceWorker.ready.then(async (registration) => {
      const existing = await registration.pushManager.getSubscription()
      setSubscribed(existing !== null)
    })
  }, [supported, memberId])

  const subscribe = useCallback(async () => {
    if (!supported || !memberId) return

    const result = await Notification.requestPermission()
    setPermission(result)
    if (result !== 'granted') return

    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY),
    })

    const json = subscription.toJSON()
    const { error } = await supabase.from('push_subscriptions').insert({
      member_id: memberId,
      endpoint: json.endpoint!,
      p256dh: json.keys!.p256dh,
      auth: json.keys!.auth,
    })
    if (error) throw error

    setSubscribed(true)
  }, [supported, memberId])

  return { supported, permission, subscribed, subscribe }
}
