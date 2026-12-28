import { useCallback, useEffect, useState } from 'react'

import { supabase } from '../lib/supabase'
import type { RecurrenceFrequency, TaskStatus } from '../lib/database.types'

export interface TaskWithRelations {
  id: string
  title: string
  description: string | null
  due_date: string
  status: TaskStatus
  recurrence_rule_id: string | null
  category: { id: string; name: string; color: string } | null
  assignee: { id: string; display_name: string } | null
  recurrence_rule: { frequency: RecurrenceFrequency } | null
  completion: { completed_by_name: string; completed_at: string } | null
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
        'id, title, description, due_date, status, recurrence_rule_id, category:categories(id, name, color), assignee:members!tasks_assigned_to_fkey(id, display_name), recurrence_rule:recurrence_rules(frequency)',
      )
      .eq('house_id', houseId)
      .order('due_date', { ascending: true })

    const tasksData = (data as unknown as Omit<TaskWithRelations, 'completion'>[]) ?? []

    const doneIds = tasksData.filter((t) => t.status === 'done').map((t) => t.id)
    const completionsById = new Map<string, { completed_by_name: string; completed_at: string }>()
    if (doneIds.length > 0) {
      const { data: completions } = await supabase
        .from('task_completions')
        .select('task_id, completed_at, member:members!task_completions_completed_by_fkey(display_name)')
        .in('task_id', doneIds)
        .order('completed_at', { ascending: false })

      for (const row of (completions as unknown as {
        task_id: string
        completed_at: string
        member: { display_name: string } | null
      }[]) ?? []) {
        // Mais de uma conclusão pode existir se a tarefa foi reaberta e
        // concluída de novo; com order desc, a primeira vista é a mais recente.
        if (!completionsById.has(row.task_id) && row.member) {
          completionsById.set(row.task_id, { completed_by_name: row.member.display_name, completed_at: row.completed_at })
        }
      }
    }

    setTasks(tasksData.map((task) => ({ ...task, completion: completionsById.get(task.id) ?? null })))
    setLoading(false)
  }, [houseId])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function createTask(input: {
    title: string
    description: string | null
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
      description: input.description,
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

  async function updateTask(
    taskId: string,
    input: {
      title: string
      description: string | null
      dueDate: string
      categoryId: string | null
      assignedTo: string | null
      recurrence: 'none' | 'daily' | 'weekly' | 'monthly'
      currentRecurrenceRuleId: string | null
    },
  ) {
    let recurrenceRuleId: string | null = input.currentRecurrenceRuleId

    if (input.recurrence === 'none') {
      if (recurrenceRuleId) {
        await supabase.from('tasks').update({ recurrence_rule_id: null }).eq('id', taskId)
        await supabase.from('recurrence_rules').delete().eq('id', recurrenceRuleId)
        recurrenceRuleId = null
      }
    } else {
      const dueDateObj = new Date(`${input.dueDate}T00:00:00`)
      const ruleFields = {
        frequency: input.recurrence,
        days_of_week: input.recurrence === 'weekly' ? [dueDateObj.getDay()] : null,
        day_of_month: input.recurrence === 'monthly' ? dueDateObj.getDate() : null,
      }
      if (recurrenceRuleId) {
        const { error: ruleError } = await supabase.from('recurrence_rules').update(ruleFields).eq('id', recurrenceRuleId)
        if (ruleError) throw ruleError
      } else {
        recurrenceRuleId = crypto.randomUUID()
        const { error: ruleError } = await supabase.from('recurrence_rules').insert({ id: recurrenceRuleId, ...ruleFields })
        if (ruleError) throw ruleError
      }
    }

    const { error } = await supabase
      .from('tasks')
      .update({
        title: input.title,
        description: input.description,
        due_date: input.dueDate,
        category_id: input.categoryId,
        assigned_to: input.assignedTo,
        recurrence_rule_id: recurrenceRuleId,
      })
      .eq('id', taskId)
    if (error) throw error
    await refresh()
  }

  async function postponeTask(taskId: string, dueDate: string) {
    const { error } = await supabase.from('tasks').update({ due_date: dueDate }).eq('id', taskId)
    if (error) throw error
    await refresh()
  }

  async function deleteTask(taskId: string, recurrenceRuleId: string | null) {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId)
    if (error) throw error
    if (recurrenceRuleId) {
      await supabase.from('recurrence_rules').delete().eq('id', recurrenceRuleId)
    }
    await refresh()
  }

  return { tasks, loading, createTask, toggleTaskStatus, updateTask, postponeTask, deleteTask, refresh }
}
