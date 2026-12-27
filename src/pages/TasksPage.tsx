import { useState } from 'react'
import { useSearchParams } from 'react-router'

import { AddTaskSheet } from '../components/AddTaskSheet'
import { useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'
import { useMembers } from '../hooks/useMembers'
import { usePushNotifications } from '../hooks/usePushNotifications'
import { useTasks, type TaskWithRelations } from '../hooks/useTasks'
import { CreateHousePage } from './CreateHousePage'

const recurrenceLabel: Record<string, string> = {
  daily: 'diária',
  weekly: 'semanal',
  monthly: 'mensal',
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(dateStr: string) {
  const [, month, day] = dateStr.split('-')
  return `${day}/${month}`
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" stroke="var(--color-on-brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TaskRow({ task, onToggle }: { task: TaskWithRelations; onToggle: (status: 'pending' | 'done') => void }) {
  const done = task.status === 'done'
  return (
    <div className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => onToggle(done ? 'pending' : 'done')}
        aria-label={done ? 'Reabrir tarefa' : 'Concluir tarefa'}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
          done ? 'border-brand-500 bg-brand-500' : 'border-border-strong bg-surface-200'
        }`}
      >
        {done && <CheckIcon />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`text-sm ${done ? 'text-ink-muted line-through' : 'text-ink'}`}>{task.title}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span>{formatDate(task.due_date)}</span>
          {task.recurrence_rule && <span className="text-brand-500">↻ {recurrenceLabel[task.recurrence_rule.frequency]}</span>}
        </div>
      </div>
      {task.category && (
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium uppercase tracking-wide"
          style={{ backgroundColor: `${task.category.color}22`, color: task.category.color }}
        >
          {task.category.name}
        </span>
      )}
      {task.assignee && (
        <div
          className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[10px] font-semibold text-on-brand"
          title={task.assignee.display_name}
        >
          {task.assignee.display_name.slice(0, 2).toUpperCase()}
        </div>
      )}
    </div>
  )
}

function Section({
  label,
  tasks,
  onToggle,
}: {
  label: string
  tasks: TaskWithRelations[]
  onToggle: (id: string, status: 'pending' | 'done') => void
}) {
  if (tasks.length === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <div className="rounded-2xl border border-border bg-surface-200 px-4 shadow-sm">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onToggle={(status) => onToggle(task.id, status)} />
        ))}
      </div>
    </div>
  )
}

export function TasksPage() {
  const { member, houseId, loading: houseLoading, createHouse, joinHouse } = useHouse()
  const { tasks, loading: tasksLoading, createTask, toggleTaskStatus } = useTasks(houseId)
  const { categories } = useCategories(houseId)
  const { members } = useMembers(houseId)
  const push = usePushNotifications(member?.id ?? null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [notifDismissed, setNotifDismissed] = useState(false)

  const addOpen = searchParams.get('add') === '1'
  function closeAdd() {
    setSearchParams({}, { replace: true })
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

      <Section label="Atrasadas" tasks={overdueTasks} onToggle={toggleTaskStatus} />
      <Section label="Hoje" tasks={todayTasks} onToggle={toggleTaskStatus} />
      <Section label="Próximas" tasks={upcomingTasks} onToggle={toggleTaskStatus} />

      <AddTaskSheet open={addOpen} onClose={closeAdd} categories={categories} members={members} createTask={createTask} />
    </div>
  )
}
