import { type ReactNode, useState } from 'react'

import { AddTaskSheet } from '../components/AddTaskSheet'
import { TaskRow } from '../components/TaskRow'
import { useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'
import { useMembers } from '../hooks/useMembers'
import { useTasks, type TaskWithRelations } from '../hooks/useTasks'

type StatusFilter = 'all' | 'pending' | 'done'

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
        active ? 'border-brand-500 bg-brand-100 text-brand-600' : 'border-border text-ink-muted'
      }`}
    >
      {children}
    </button>
  )
}

export function AllTasksPage() {
  const { houseId } = useHouse()
  const { tasks, loading, createTask, toggleTaskStatus, updateTask, deleteTask } = useTasks(houseId)
  const { categories } = useCategories(houseId)
  const { members } = useMembers(houseId)

  const [status, setStatus] = useState<StatusFilter>('pending')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [assigneeId, setAssigneeId] = useState<string | null>(null)
  const [editingTask, setEditingTask] = useState<TaskWithRelations | null>(null)

  const filtered = tasks
    .filter((t) => status === 'all' || t.status === status)
    .filter((t) => !categoryId || t.category?.id === categoryId)
    .filter((t) => !assigneeId || t.assignee?.id === assigneeId)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
        Tarefas
      </h1>

      <div className="flex flex-col gap-3">
        <div className="flex gap-2 overflow-x-auto">
          <Chip active={status === 'pending'} onClick={() => setStatus('pending')}>
            Pendentes
          </Chip>
          <Chip active={status === 'done'} onClick={() => setStatus('done')}>
            Concluídas
          </Chip>
          <Chip active={status === 'all'} onClick={() => setStatus('all')}>
            Todas
          </Chip>
        </div>

        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            <Chip active={categoryId === null} onClick={() => setCategoryId(null)}>
              Toda categoria
            </Chip>
            {categories.map((c) => (
              <Chip key={c.id} active={categoryId === c.id} onClick={() => setCategoryId(c.id)}>
                {c.name}
              </Chip>
            ))}
          </div>
        )}

        {members.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            <Chip active={assigneeId === null} onClick={() => setAssigneeId(null)}>
              Todo mundo
            </Chip>
            {members.map((m) => (
              <Chip key={m.id} active={assigneeId === m.id} onClick={() => setAssigneeId(m.id)}>
                {m.display_name}
              </Chip>
            ))}
          </div>
        )}
      </div>

      {loading && <p className="text-ink-muted">Carregando...</p>}
      {!loading && filtered.length === 0 && <p className="text-ink-muted">Nenhuma tarefa encontrada com esses filtros.</p>}

      {filtered.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface-200 px-4 shadow-sm">
          {filtered.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={(newStatus) => toggleTaskStatus(task.id, newStatus)}
              onEdit={setEditingTask}
            />
          ))}
        </div>
      )}

      <AddTaskSheet
        open={!!editingTask}
        onClose={() => setEditingTask(null)}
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
