import { type FormEvent, useState } from 'react'

interface CreateHousePageProps {
  createHouse: (houseName: string, displayName: string) => Promise<void>
}

export function CreateHousePage({ createHouse }: CreateHousePageProps) {
  const [houseName, setHouseName] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await createHouse(houseName, displayName)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar a casa')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-gray-900">Criar sua casa</h1>
        <p className="mb-6 text-sm text-gray-500">
          Dê um nome para a casa e como você quer ser chamado por lá.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            required
            placeholder="Nome da casa (ex: Apê da família)"
            value={houseName}
            onChange={(event) => setHouseName(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          />
          <input
            required
            placeholder="Seu nome"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-violet-500"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-md bg-violet-600 px-3 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-60"
          >
            {loading ? 'Criando...' : 'Criar casa'}
          </button>
        </form>
      </div>
    </div>
  )
}
