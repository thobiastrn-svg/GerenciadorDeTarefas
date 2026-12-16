import { useEffect, useState } from 'react'

import { supabase } from '../lib/supabase'

export interface HouseMember {
  id: string
  display_name: string
}

export function useMembers(houseId: string | null) {
  const [members, setMembers] = useState<HouseMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!houseId) {
      setMembers([])
      setLoading(false)
      return
    }

    setLoading(true)
    supabase
      .from('members')
      .select('id, display_name')
      .eq('house_id', houseId)
      .order('display_name', { ascending: true })
      .then(({ data }) => {
        setMembers(data ?? [])
        setLoading(false)
      })
  }, [houseId])

  return { members, loading }
}
