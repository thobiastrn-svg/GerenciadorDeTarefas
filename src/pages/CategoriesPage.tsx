import { type FormEvent, useState } from 'react'

import { useCategories } from '../hooks/useCategories'
import { useHouse } from '../hooks/useHouse'

export function CategoriesPage() {
  const { houseId } = useHouse()
  const { categories, loading, createCategory } = useCategories(houseId)
  const [name, setName] = useState('')
  const [color, setColor] = useState('#7c3aed')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      await createCategory(name, color)
      setName('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar categoria')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 bg-white p-4"
      >
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500">Nome</label>
          <input
            required
            placeholder="Ex: Cozinha"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-gray-500">Cor</label>
          <input
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className="h-9 w-14 rounded-md border border-gray-300"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
        >
          Adicionar categoria
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>

      <div className="flex flex-wrap gap-2">
        {loading && <p className="text-gray-500">Carregando...</p>}
        {!loading && categories.length === 0 && (
          <p className="text-gray-500">Nenhuma categoria ainda.</p>
        )}
        {categories.map((category) => (
          <span
            key={category.id}
            className="rounded-full px-3 py-1 text-sm"
            style={{ backgroundColor: `${category.color}22`, color: category.color }}
          >
            {category.name}
          </span>
        ))}
      </div>
    </div>
  )
}
