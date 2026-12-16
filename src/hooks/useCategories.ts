import { useCallback, useEffect, useState } from 'react'

import { supabase } from '../lib/supabase'

export interface Category {
  id: string
  name: string
  color: string
}

export function useCategories(houseId: string | null) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!houseId) {
      setCategories([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data } = await supabase
      .from('categories')
      .select('id, name, color')
      .eq('house_id', houseId)
      .order('name', { ascending: true })

    setCategories(data ?? [])
    setLoading(false)
  }, [houseId])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function createCategory(name: string, color: string) {
    if (!houseId) throw new Error('Casa não definida')
    const { error } = await supabase.from('categories').insert({ house_id: houseId, name, color })
    if (error) throw error
    await refresh()
  }

  return { categories, loading, createCategory, refresh }
}
