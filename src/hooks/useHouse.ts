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

    const { data: house, error: houseError } = await supabase
      .from('houses')
      .insert({ name: houseName })
      .select()
      .single()
    if (houseError) throw houseError

    const { error: memberError } = await supabase.from('members').insert({
      house_id: house.id,
      user_id: user.id,
      display_name: displayName,
    })
    if (memberError) throw memberError

    await refresh()
  }

  return { member, houseId: member?.house_id ?? null, loading, createHouse, refresh }
}
