import { type FormEvent, useState } from 'react'

import { useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'
import { useTasks } from '../hooks/useTasks'

export function CategoriesPage() {
  const { houseId } = useHouse()
  const { categories, loading, createCategory } = useCategories(houseId)
  const { tasks } = useTasks(houseId)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState('#2f5bff')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      await createCategory(name, color)
      setName('')
      setShowForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar categoria')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
          Categorias
        </h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          aria-label="Nova categoria"
          className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-500 text-on-brand"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-surface-200 p-4 shadow-sm"
        >
          <div className="flex flex-col gap-1">
            <label className="text-xs text-ink-muted">Nome</label>
            <input
              required
              autoFocus
              placeholder="Ex: Cozinha"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-md border border-border px-3 py-2 text-sm outline-border-strong"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-ink-muted">Cor</label>
            <input
              type="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              className="h-9 w-14 rounded-md border border-border"
            />
          </div>
          <button type="submit" className="rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-on-brand">
            Adicionar
          </button>
          {error && <p className="w-full text-sm text-negative-500">{error}</p>}
        </form>
      )}

      <div className="flex flex-col gap-3">
        {loading && <p className="text-ink-muted">Carregando...</p>}
        {!loading && categories.length === 0 && <p className="text-ink-muted">Nenhuma categoria ainda.</p>}
        {categories.map((category) => {
          const count = tasks.filter((t) => t.category?.id === category.id).length
          return (
            <div
              key={category.id}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface-200 p-4 shadow-sm"
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base font-semibold"
                style={{ backgroundColor: `${category.color}22`, color: category.color }}
              >
                {category.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{category.name}</p>
                <p className="text-xs text-ink-muted">{count} tarefas</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
