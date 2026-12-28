import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

interface Member {
  id: string
  house_id: string
  display_name: string
}

export function useHouse() {
  const { user } = useAuth()
  const [member, setMember] = useState<Member | null>(null)
  const [houseName, setHouseName] = useState<string | null>(null)
  const [inviteCode, setInviteCode] = useState<string | null>(null)
  const [notificationHour, setNotificationHour] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) {
      setMember(null)
      setHouseName(null)
      setInviteCode(null)
      setNotificationHour(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const { data } = await supabase
      .from('members')
      .select('id, house_id, display_name, house:houses(name, invite_code, notification_hour)')
      .eq('user_id', user.id)
      .maybeSingle()

    type HouseInfo = { name: string; invite_code: string; notification_hour: number } | null
    const house = (data?.house as HouseInfo) ?? null

    setMember(data ? { id: data.id, house_id: data.house_id, display_name: data.display_name } : null)
    setHouseName(house?.name ?? null)
    setInviteCode(house?.invite_code ?? null)
    setNotificationHour(house?.notification_hour ?? null)
    setLoading(false)
  }, [user])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function createHouse(houseName: string, displayName: string) {
    if (!user) throw new Error('Usuário não autenticado')

    // RPC: o usuário ainda não é membro da casa no momento da criação, então
    // um insert comum + select ficaria bloqueado pela policy de SELECT.
    // A função cria a casa e o vínculo de membro atomicamente (SECURITY DEFINER).
    const { error } = await supabase.rpc('create_house', {
      house_name: houseName,
      member_display_name: displayName,
    })
    if (error) throw error

    await refresh()
  }

  async function joinHouse(code: string, displayName: string) {
    if (!user) throw new Error('Usuário não autenticado')

    const { error } = await supabase.rpc('join_house', {
      invite_code: code,
      member_display_name: displayName,
    })
    if (error) throw error

    await refresh()
  }

  async function updateNotificationHour(hour: number) {
    if (!member) throw new Error('Casa não definida')
    const { error } = await supabase.from('houses').update({ notification_hour: hour }).eq('id', member.house_id)
    if (error) throw error
    setNotificationHour(hour)
  }

  async function leaveHouse() {
    if (!member) throw new Error('Casa não definida')

    const { count } = await supabase
      .from('members')
      .select('id', { count: 'exact', head: true })
      .eq('house_id', member.house_id)

    if ((count ?? 0) <= 1) {
      // Único morador: apaga a casa inteira (categorias/tarefas/membros caem em cascata).
      const { error } = await supabase.from('houses').delete().eq('id', member.house_id)
      if (error) throw error
    } else {
      const { error } = await supabase.from('members').delete().eq('id', member.id)
      if (error) throw error
    }

    await refresh()
  }

  return {
    member,
    houseId: member?.house_id ?? null,
    houseName,
    inviteCode,
    notificationHour,
    loading,
    createHouse,
    joinHouse,
    updateNotificationHour,
    leaveHouse,
    refresh,
  }
}
