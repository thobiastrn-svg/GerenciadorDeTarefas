import type { TaskWithRelations } from '../hooks/useTasks'

export const recurrenceLabel: Record<string, string> = {
  daily: 'diária',
  weekly: 'semanal',
  monthly: 'mensal',
}

export function formatDate(dateStr: string) {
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

function NoteIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 3h10a2 2 0 0 1 2 2v14l-4-3H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8 8h8M8 12h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function formatCompletedAt(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === now.toDateString()) return time
  return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${time}`
}

export function TaskRow({
  task,
  onToggle,
  onEdit,
}: {
  task: TaskWithRelations
  onToggle: (status: 'pending' | 'done') => void
  onEdit?: (task: TaskWithRelations) => void
}) {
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
      <button
        type="button"
        onClick={() => onEdit?.(task)}
        className="flex min-w-0 flex-1 flex-col items-start text-left"
      >
        <p className={`flex items-center gap-1 text-sm ${done ? 'text-ink-muted line-through' : 'text-ink'}`}>
          {task.title}
          {task.description && <NoteIcon />}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span>{formatDate(task.due_date)}</span>
          {task.recurrence_rule && <span className="text-brand-500">↻ {recurrenceLabel[task.recurrence_rule.frequency]}</span>}
          {done && task.completion && (
            <span>
              concluída por {task.completion.completed_by_name} às {formatCompletedAt(task.completion.completed_at)}
            </span>
          )}
        </div>
      </button>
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

export function TaskSection({
  label,
  tasks,
  onToggle,
  onEdit,
}: {
  label: string
  tasks: TaskWithRelations[]
  onToggle: (id: string, status: 'pending' | 'done') => void
  onEdit?: (task: TaskWithRelations) => void
}) {
  if (tasks.length === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <div className="rounded-2xl border border-border bg-surface-200 px-4 shadow-sm">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} onToggle={(status) => onToggle(task.id, status)} onEdit={onEdit} />
        ))}
      </div>
    </div>
  )
}
