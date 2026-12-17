import { type FormEvent, useState } from 'react'

import { useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'
import { useMembers } from '../hooks/useMembers'
import { usePushNotifications } from '../hooks/usePushNotifications'
import { useTasks } from '../hooks/useTasks'
import { CreateHousePage } from './CreateHousePage'

const recurrenceLabel: Record<string, string> = {
  daily: 'diária',
  weekly: 'semanal',
  monthly: 'mensal',
}

function isOverdue(dueDate: string, status: string) {
  if (status === 'done') return false
  const today = new Date().toISOString().slice(0, 10)
  return dueDate < today
}

export function TasksPage() {
  const { member, houseId, loading: houseLoading, createHouse } = useHouse()
  const { tasks, loading: tasksLoading, createTask, toggleTaskStatus } = useTasks(houseId)
  const { categories } = useCategories(houseId)
  const { members } = useMembers(houseId)
  const push = usePushNotifications(member?.id ?? null)

  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [categoryId, setCategoryId] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [recurrence, setRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none')
  const [error, setError] = useState<string | null>(null)

  if (houseLoading) {
    return <p className="text-gray-500">Carregando...</p>
  }

  if (!houseId) {
    return <CreateHousePage createHouse={createHouse} />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      await createTask({
        title,
        dueDate,
        categoryId: categoryId || null,
        assignedTo: assignedTo || null,
        recurrence,
      })
      setTitle('')
      setRecurrence('none')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar tarefa')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {push.supported && !push.subscribed && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm text-violet-900">
          <span>Ative notificações para receber lembretes de tarefas.</span>
          <button
            type="button"
            onClick={() => push.subscribe()}
            className="shrink-0 rounded-md bg-violet-600 px-3 py-1.5 font-medium text-white hover:bg-violet-700"
          >
            Ativar notificações
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4"
      >
        <h2 className="text-sm font-medium text-gray-700">Nova tarefa</h2>
        <input
          required
          placeholder="O que precisa ser feito?"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
        />
        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          />
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          >
            <option value="">Sem categoria</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={assignedTo}
            onChange={(event) => setAssignedTo(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          >
            <option value="">Sem responsável</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.display_name}
              </option>
            ))}
          </select>
          <select
            value={recurrence}
            onChange={(event) => setRecurrence(event.target.value as typeof recurrence)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          >
            <option value="none">Não repete</option>
            <option value="daily">Repete diariamente</option>
            <option value="weekly">Repete semanalmente</option>
            <option value="monthly">Repete mensalmente</option>
          </select>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          className="self-start rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
        >
          Adicionar
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {tasksLoading && <p className="text-gray-500">Carregando tarefas...</p>}
        {!tasksLoading && tasks.length === 0 && (
          <p className="text-gray-500">Nenhuma tarefa ainda. Adicione a primeira acima.</p>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-center justify-between gap-3 rounded-lg border bg-white p-3 ${
              isOverdue(task.due_date, task.status) ? 'border-red-300' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={task.status === 'done'}
                onChange={(event) =>
                  toggleTaskStatus(task.id, event.target.checked ? 'done' : 'pending')
                }
                className="h-4 w-4"
              />
              <div>
                <p
                  className={`text-sm font-medium ${
                    task.status === 'done' ? 'text-gray-400 line-through' : 'text-gray-900'
                  }`}
                >
                  {task.title}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                  <span>{task.due_date}</span>
                  {task.category && (
                    <span
                      className="rounded-full px-2 py-0.5"
                      style={{ backgroundColor: `${task.category.color}22`, color: task.category.color }}
                    >
                      {task.category.name}
                    </span>
                  )}
                  {task.assignee && <span>{task.assignee.display_name}</span>}
                  {task.recurrence_rule && (
                    <span className="text-violet-600">
                      ↻ {recurrenceLabel[task.recurrence_rule.frequency]}
                    </span>
                  )}
                  {isOverdue(task.due_date, task.status) && (
                    <span className="font-medium text-red-600">Atrasada</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
