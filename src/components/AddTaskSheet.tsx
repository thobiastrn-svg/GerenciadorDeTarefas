import { type FormEvent, useEffect, useState } from 'react'

import type { Category } from '../hooks/useCategories'
import type { TaskWithRelations } from '../hooks/useTasks'
import type { HouseMember } from '../hooks/useMembers'
import { todayLocal } from '../lib/date'

interface AddTaskSheetProps {
  open: boolean
  onClose: () => void
  categories: Category[]
  members: HouseMember[]
  task?: TaskWithRelations | null
  createTask: (input: {
    title: string
    description: string | null
    dueDate: string
    categoryId: string | null
    assignedTo: string | null
    recurrence: 'none' | 'daily' | 'weekly' | 'monthly'
  }) => Promise<void>
  updateTask?: (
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
  ) => Promise<void>
  deleteTask?: (taskId: string, recurrenceRuleId: string | null) => Promise<void>
}

const recurrenceOptions: { id: 'none' | 'daily' | 'weekly' | 'monthly'; label: string }[] = [
  { id: 'none', label: 'Não repete' },
  { id: 'daily', label: 'Diária' },
  { id: 'weekly', label: 'Semanal' },
  { id: 'monthly', label: 'Mensal' },
]

function addDays(dateStr: string, days: number) {
  const date = new Date(`${dateStr}T00:00:00`)
  date.setDate(date.getDate() + days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function AddTaskSheet({ open, onClose, categories, members, task, createTask, updateTask, deleteTask }: AddTaskSheetProps) {
  const isEditing = !!task
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState(() => todayLocal())
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [assignedTo, setAssignedTo] = useState<string | null>(null)
  const [recurrence, setRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    if (!open) return
    if (task) {
      setTitle(task.title)
      setDescription(task.description ?? '')
      setDueDate(task.due_date)
      setCategoryId(task.category?.id ?? null)
      setAssignedTo(task.assignee?.id ?? null)
      setRecurrence(task.recurrence_rule?.frequency ?? 'none')
    } else {
      setTitle('')
      setDescription('')
      setDueDate(todayLocal())
      setCategoryId(null)
      setAssignedTo(null)
      setRecurrence('none')
    }
    setError(null)
    setConfirmingDelete(false)
  }, [open, task])

  if (!open) return null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const trimmedDescription = description.trim() || null
      if (task && updateTask) {
        await updateTask(task.id, {
          title,
          description: trimmedDescription,
          dueDate,
          categoryId,
          assignedTo,
          recurrence,
          currentRecurrenceRuleId: task.recurrence_rule_id,
        })
      } else {
        await createTask({ title, description: trimmedDescription, dueDate, categoryId, assignedTo, recurrence })
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar tarefa')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!task || !deleteTask) return
    setSubmitting(true)
    setError(null)
    try {
      await deleteTask(task.id, task.recurrence_rule_id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir tarefa')
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-surface-200 p-5 shadow-[0_16px_40px_rgba(23,26,33,0.14)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{isEditing ? 'Editar tarefa' : 'Nova tarefa'}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-ink-muted">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <label htmlFor="task-title" className="text-sm text-ink-muted">
              O que precisa ser feito?
            </label>
            <input
              id="task-title"
              required
              placeholder="Ex: Lavar a louça"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="rounded-md border border-border bg-surface-200 px-3 py-2 text-sm outline-border-strong"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="task-description" className="text-sm text-ink-muted">
              Observações (opcional)
            </label>
            <textarea
              id="task-description"
              rows={2}
              placeholder="Ex: usar o produto verde, trocar o saco do lixo também..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="resize-none rounded-md border border-border bg-surface-200 px-3 py-2 text-sm outline-border-strong"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="task-date" className="text-sm text-ink-muted">
              Data
            </label>
            <input
              id="task-date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="rounded-md border border-border bg-surface-200 px-3 py-2 text-sm outline-border-strong"
            />
            {isEditing && (
              <div className="mt-1 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDueDate(addDays(todayLocal(), 1))}
                  className="rounded-full border border-border px-3 py-1 text-xs text-ink-muted"
                >
                  Adiar p/ amanhã
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(addDays(dueDate, 7))}
                  className="rounded-full border border-border px-3 py-1 text-xs text-ink-muted"
                >
                  Adiar 1 semana
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">Categoria</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategoryId(null)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  categoryId === null ? 'border-transparent bg-surface-300 font-semibold' : 'border-border text-ink-muted'
                }`}
              >
                Sem categoria
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setCategoryId(category.id)}
                  className="rounded-full border px-3 py-1 text-sm"
                  style={
                    categoryId === category.id
                      ? { backgroundColor: `${category.color}22`, color: category.color, borderColor: 'transparent', fontWeight: 600 }
                      : { borderColor: 'var(--color-border)', color: 'var(--color-ink-muted)' }
                  }
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">Responsável</span>
            <div className="flex gap-3">
              {members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => setAssignedTo(assignedTo === member.id ? null : member.id)}
                  title={member.display_name}
                  className={`flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-xs font-semibold text-on-brand ${
                    assignedTo === member.id ? 'ring-2 ring-brand-500 ring-offset-2' : ''
                  }`}
                >
                  {member.display_name.slice(0, 2).toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm text-ink-muted">Repetição</span>
            <div className="flex rounded-md bg-surface-300 p-0.5">
              {recurrenceOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setRecurrence(option.id)}
                  className={`flex-1 rounded-sm px-1 py-2 text-xs font-semibold ${
                    recurrence === option.id ? 'bg-surface-200 text-ink shadow-sm' : 'text-ink-muted'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-negative-500">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-brand-500 py-3 text-sm font-semibold text-on-brand disabled:opacity-60"
          >
            {submitting ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Adicionar tarefa'}
          </button>

          {isEditing && deleteTask && (
            <div>
              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="w-full py-1 text-center text-sm text-negative-500"
                >
                  Excluir tarefa
                </button>
              ) : (
                <div className="flex flex-col gap-2 rounded-md border border-negative-500/30 p-3">
                  <p className="text-sm text-ink-muted">Excluir esta tarefa definitivamente?</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="flex-1 rounded-md border border-border py-2 text-sm"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleDelete}
                      className="flex-1 rounded-md bg-negative-500 py-2 text-sm font-semibold text-on-brand disabled:opacity-60"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
