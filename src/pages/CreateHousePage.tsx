import { type FormEvent, useEffect, useState } from 'react'

interface CreateHousePageProps {
  createHouse: (houseName: string, displayName: string) => Promise<void>
  joinHouse: (code: string, displayName: string) => Promise<void>
}

export function CreateHousePage({ createHouse, joinHouse }: CreateHousePageProps) {
  const pendingCode = sessionStorage.getItem('pending-invite-code')
  const [mode, setMode] = useState<'create' | 'join'>(pendingCode ? 'join' : 'create')
  const [houseName, setHouseName] = useState('')
  const [inviteCode, setInviteCode] = useState(pendingCode ?? '')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (pendingCode) sessionStorage.removeItem('pending-invite-code')
  }, [pendingCode])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (mode === 'create') {
        await createHouse(houseName, displayName)
      } else {
        await joinHouse(inviteCode, displayName)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo deu errado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-2">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface-200 p-6 shadow-sm">
        <div className="mb-5 flex rounded-full bg-surface-300 p-1">
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`flex-1 rounded-full py-2 text-sm font-semibold ${
              mode === 'create' ? 'bg-surface-200 text-ink shadow-sm' : 'text-ink-muted'
            }`}
          >
            Criar casa
          </button>
          <button
            type="button"
            onClick={() => setMode('join')}
            className={`flex-1 rounded-full py-2 text-sm font-semibold ${
              mode === 'join' ? 'bg-surface-200 text-ink shadow-sm' : 'text-ink-muted'
            }`}
          >
            Entrar com código
          </button>
        </div>

        {mode === 'create' ? (
          <p className="mb-4 text-sm text-ink-muted">Dê um nome para a casa e como você quer ser chamado por lá.</p>
        ) : (
          <p className="mb-4 text-sm text-ink-muted">
            Peça o código de convite para quem já criou a casa da família (está no Perfil da pessoa).
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === 'create' ? (
            <input
              required
              placeholder="Nome da casa (ex: Apê da família)"
              value={houseName}
              onChange={(event) => setHouseName(event.target.value)}
              className="rounded-md border border-border px-3 py-2 text-sm outline-border-strong"
            />
          ) : (
            <input
              required
              placeholder="Código de convite (ex: AB12CD)"
              value={inviteCode}
              onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
              className="rounded-md border border-border px-3 py-2 text-sm uppercase tracking-widest outline-border-strong"
              maxLength={6}
            />
          )}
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
            {loading ? 'Enviando...' : mode === 'create' ? 'Criar casa' : 'Entrar na casa'}
          </button>
        </form>
      </div>
    </div>
  )
}
