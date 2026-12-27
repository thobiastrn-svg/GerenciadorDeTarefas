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
    <div className="flex min-h-[70vh] items-center justify-center px-2">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface-200 p-6 shadow-sm">
        <h1 className="mb-1 text-xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
          Criar sua casa
        </h1>
        <p className="mb-6 text-sm text-ink-muted">Dê um nome para a casa e como você quer ser chamado por lá.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            required
            placeholder="Nome da casa (ex: Apê da família)"
            value={houseName}
            onChange={(event) => setHouseName(event.target.value)}
            className="rounded-md border border-border px-3 py-2 text-sm outline-border-strong"
          />
          <input
            required
            placeholder="Seu nome"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="rounded-md border border-border px-3 py-2 text-sm outline-border-strong"
          />

          {error && <p className="text-sm text-negative-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-md bg-brand-500 px-3 py-2 text-sm font-semibold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Criando...' : 'Criar casa'}
          </button>
        </form>
      </div>
    </div>
  )
}
