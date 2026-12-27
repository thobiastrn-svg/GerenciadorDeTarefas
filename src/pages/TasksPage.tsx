import { useState } from 'react'
import { useSearchParams } from 'react-router'

import { AddTaskSheet } from '../components/AddTaskSheet'
import { TaskSection } from '../components/TaskRow'
import { useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'
import { useMembers } from '../hooks/useMembers'
import { usePushNotifications } from '../hooks/usePushNotifications'
import { useTasks, type TaskWithRelations } from '../hooks/useTasks'
import { CreateHousePage } from './CreateHousePage'

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function TasksPage() {
  const { member, houseId, loading: houseLoading, createHouse, joinHouse } = useHouse()
  const { tasks, loading: tasksLoading, createTask, toggleTaskStatus, updateTask, deleteTask } = useTasks(houseId)
  const { categories } = useCategories(houseId)
  const { members } = useMembers(houseId)
  const push = usePushNotifications(member?.id ?? null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [notifDismissed, setNotifDismissed] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskWithRelations | null>(null)

  const addOpen = searchParams.get('add') === '1'
  function closeAdd() {
    setSearchParams({}, { replace: true })
    setEditingTask(null)
  }

  if (houseLoading) {
    return <p className="text-ink-muted">Carregando...</p>
  }

  if (!houseId) {
    return <CreateHousePage createHouse={createHouse} joinHouse={joinHouse} />
  }

  const todayStr = today()
  const overdueTasks = tasks.filter((t) => t.status === 'pending' && t.due_date < todayStr)
  const todayTasks = tasks.filter((t) => t.due_date === todayStr)
  const upcomingTasks = tasks.filter((t) => t.status === 'pending' && t.due_date > todayStr)
  const pendingToday = tasks.filter((t) => t.due_date <= todayStr)
  const doneCount = pendingToday.filter((t) => t.status === 'done').length
  const totalCount = pendingToday.length
  const remaining = totalCount - doneCount
  const pct = totalCount ? doneCount / totalCount : 0
  const circumference = 2 * Math.PI * 16

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm text-ink-muted">
          {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="text-2xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
          Olá, {member?.display_name ?? ''}
        </h1>
      </div>

      {totalCount > 0 && (
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface-200 p-5 shadow-sm">
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="16" fill="none" stroke="var(--color-border)" strokeWidth="4" />
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="var(--color-brand-500)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${circumference * pct} ${circumference}`}
              transform="rotate(-90 20 20)"
            />
          </svg>
          <div>
            <p className="text-sm font-semibold">
              {doneCount} de {totalCount} concluídas
            </p>
            <p className="text-sm text-ink-muted">
              {remaining > 0 ? `Continue assim — faltam ${remaining} tarefas hoje` : 'Tudo em dia por aqui!'}
            </p>
          </div>
        </div>
      )}

      {push.supported && !push.subscribed && !notifDismissed && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-100 p-3 text-sm text-brand-600">
          <span>Ative notificações para receber lembretes de tarefas.</span>
          <button
            type="button"
            onClick={() => {
              setNotifDismissed(true)
              push.subscribe()
            }}
            className="shrink-0 rounded-md bg-brand-500 px-3 py-1.5 font-medium text-on-brand"
          >
            Ativar
          </button>
        </div>
      )}

      {tasksLoading && <p className="text-ink-muted">Carregando tarefas...</p>}
      {!tasksLoading && tasks.length === 0 && (
        <p className="text-ink-muted">Nenhuma tarefa ainda. Toque em + para adicionar.</p>
      )}

      <TaskSection label="Atrasadas" tasks={overdueTasks} onToggle={toggleTaskStatus} onEdit={setEditingTask} />
      <TaskSection label="Hoje" tasks={todayTasks} onToggle={toggleTaskStatus} onEdit={setEditingTask} />
      <TaskSection label="Próximas" tasks={upcomingTasks} onToggle={toggleTaskStatus} onEdit={setEditingTask} />

      <AddTaskSheet
        open={addOpen || !!editingTask}
        onClose={closeAdd}
        categories={categories}
        members={members}
        task={editingTask}
        createTask={createTask}
        updateTask={updateTask}
        deleteTask={deleteTask}
      />
    </div>
  )
}
