import { useCallback, useEffect, useState } from 'react'

import { supabase } from '../lib/supabase'
import type { RecurrenceFrequency, TaskStatus } from '../lib/database.types'

export interface TaskWithRelations {
  id: string
  title: string
  description: string | null
  due_date: string
  status: TaskStatus
  category: { id: string; name: string; color: string } | null
  assignee: { id: string; display_name: string } | null
  recurrence_rule: { frequency: RecurrenceFrequency } | null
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
        'id, title, description, due_date, status, category:categories(id, name, color), assignee:members!tasks_assigned_to_fkey(id, display_name), recurrence_rule:recurrence_rules(frequency)',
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
    recurrence: 'none' | 'daily' | 'weekly' | 'monthly'
  }) {
    if (!houseId) throw new Error('Casa não definida')

    let recurrenceRuleId: string | null = null
    if (input.recurrence !== 'none') {
      // Gera o id no cliente: evita precisar ler o insert de volta (a policy de
      // SELECT de recurrence_rules só libera depois que uma tarefa a referencia).
      recurrenceRuleId = crypto.randomUUID()
      const dueDateObj = new Date(`${input.dueDate}T00:00:00`)
      const { error: ruleError } = await supabase.from('recurrence_rules').insert({
        id: recurrenceRuleId,
        frequency: input.recurrence,
        days_of_week: input.recurrence === 'weekly' ? [dueDateObj.getDay()] : null,
        day_of_month: input.recurrence === 'monthly' ? dueDateObj.getDate() : null,
      })
      if (ruleError) throw ruleError
    }

    const { error } = await supabase.from('tasks').insert({
      house_id: houseId,
      title: input.title,
      due_date: input.dueDate,
      category_id: input.categoryId,
      assigned_to: input.assignedTo,
      recurrence_rule_id: recurrenceRuleId,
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
