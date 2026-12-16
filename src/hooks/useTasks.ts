import { useCallback, useEffect, useState } from 'react'

import { supabase } from '../lib/supabase'
import type { TaskStatus } from '../lib/database.types'

export interface TaskWithRelations {
  id: string
  title: string
  description: string | null
  due_date: string
  status: TaskStatus
  category: { id: string; name: string; color: string } | null
  assignee: { id: string; display_name: string } | null
}

export function useTasks(houseId: string | null) {
  const [tasks, setTasks] = useState<TaskWithRelations[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!houseId) {
      setTasks([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data } = await supabase
      .from('tasks')
      .select(
        'id, title, description, due_date, status, category:categories(id, name, color), assignee:members!tasks_assigned_to_fkey(id, display_name)',
      )
      .eq('house_id', houseId)
      .order('due_date', { ascending: true })

    setTasks((data as unknown as TaskWithRelations[]) ?? [])
    setLoading(false)
  }, [houseId])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function createTask(input: {
    title: string
    dueDate: string
    categoryId: string | null
    assignedTo: string | null
  }) {
    if (!houseId) throw new Error('Casa não definida')
    const { error } = await supabase.from('tasks').insert({
      house_id: houseId,
      title: input.title,
      due_date: input.dueDate,
      category_id: input.categoryId,
      assigned_to: input.assignedTo,
    })
    if (error) throw error
    await refresh()
  }

  async function toggleTaskStatus(taskId: string, status: TaskStatus) {
    const { error } = await supabase.from('tasks').update({ status }).eq('id', taskId)
    if (error) throw error
    await refresh()
  }

  return { tasks, loading, createTask, toggleTaskStatus, refresh }
}
