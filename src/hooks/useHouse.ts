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
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!user) {
      setMember(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const { data } = await supabase
      .from('members')
      .select('id, house_id, display_name')
      .eq('user_id', user.id)
      .maybeSingle()

    setMember(data ?? null)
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

  return { member, houseId: member?.house_id ?? null, loading, createHouse, refresh }
}
