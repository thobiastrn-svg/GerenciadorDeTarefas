import { type FormEvent, useState } from 'react'

import { CATEGORY_ICONS, CategoryIcon, categoryIconLabel, type CategoryIconId } from '../components/CategoryIcon'
import { type Category, useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'
import { useTasks } from '../hooks/useTasks'

const swatches = ['#2f5bff', '#0f7a41', '#a3520a', '#d1273d', '#7c3aed', '#0891b2']

function IconPicker({ value, onChange }: { value: string | null; onChange: (icon: CategoryIconId) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORY_ICONS.map((icon) => (
        <button
          key={icon}
          type="button"
          onClick={() => onChange(icon)}
          aria-label={categoryIconLabel[icon]}
          aria-pressed={value === icon}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
            value === icon ? 'border-brand-500 bg-brand-100 text-brand-600' : 'border-border text-ink-muted'
          }`}
        >
          <CategoryIcon icon={icon} className="h-5 w-5" />
        </button>
      ))}
    </div>
  )
}

function CategoryForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Category
  submitLabel: string
  onSubmit: (input: { name: string; color: string; icon: CategoryIconId | null }) => Promise<void>
  onCancel: () => void
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [color, setColor] = useState(initial?.color ?? swatches[0])
  const [icon, setIcon] = useState<CategoryIconId | null>((initial?.icon as CategoryIconId) ?? null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await onSubmit({ name, color, icon })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar categoria')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-200 p-4 shadow-sm">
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
        <label className="text-xs text-ink-muted">Ícone</label>
        <IconPicker value={icon} onChange={setIcon} />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-ink-muted">Cor</label>
        <div className="flex flex-wrap items-center gap-2">
          {swatches.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              aria-label={swatch}
              aria-pressed={color === swatch}
              className={`h-8 w-8 rounded-full ${color === swatch ? 'ring-2 ring-offset-2 ring-ink' : ''}`}
              style={{ backgroundColor: swatch }}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="h-8 w-8 rounded-md border border-border"
          />
        </div>
      </div>

      {error && <p className="text-sm text-negative-500">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="flex-1 rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-on-brand disabled:opacity-60">
          {loading ? 'Salvando...' : submitLabel}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink">
          Cancelar
        </button>
      </div>
    </form>
  )
}

export function CategoriesPage() {
  const { houseId } = useHouse()
  const { categories, loading, createCategory, updateCategory, deleteCategory } = useCategories(houseId)
  const { tasks } = useTasks(houseId)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingCategory = categories.find((c) => c.id === editingId) ?? null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
          Categorias
        </h1>
        {!showForm && !editingId && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            aria-label="Nova categoria"
            className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-500 text-on-brand"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      {showForm && (
        <CategoryForm
          submitLabel="Adicionar"
          onSubmit={async (input) => {
            await createCategory(input.name, input.color, input.icon)
            setShowForm(false)
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingCategory && (
        <CategoryForm
          initial={editingCategory}
          submitLabel="Salvar"
          onSubmit={async (input) => {
            await updateCategory(editingCategory.id, input)
            setEditingId(null)
          }}
          onCancel={() => setEditingId(null)}
        />
      )}

      <div className="flex flex-col gap-3">
        {loading && <p className="text-ink-muted">Carregando...</p>}
        {!loading && categories.length === 0 && !showForm && (
          <p className="text-ink-muted">Nenhuma categoria ainda. Toque em + para criar.</p>
        )}
        {!showForm &&
          !editingId &&
          categories.map((category) => {
            const count = tasks.filter((t) => t.category?.id === category.id).length
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setEditingId(category.id)}
                className="flex items-center gap-4 rounded-2xl border border-border bg-surface-200 p-4 text-left shadow-sm"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base font-semibold"
                  style={{ backgroundColor: `${category.color}22`, color: category.color }}
                >
                  {category.icon ? <CategoryIcon icon={category.icon} className="h-5 w-5" /> : category.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{category.name}</p>
                  <p className="text-xs text-ink-muted">{count} tarefas</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-ink-faint" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )
          })}
      </div>

      {editingCategory && (
        <button
          type="button"
          onClick={async () => {
            if (!confirm(`Excluir a categoria "${editingCategory.name}"? As tarefas dela ficam sem categoria.`)) return
            await deleteCategory(editingCategory.id)
            setEditingId(null)
          }}
          className="self-start text-sm font-medium text-negative-500"
        >
          Excluir categoria
        </button>
      )}
    </div>
  )
}
