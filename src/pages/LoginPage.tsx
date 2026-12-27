import { type FormEvent, useState } from 'react'
import { Navigate } from 'react-router'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export function LoginPage() {
  const { session } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (session) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)

    if (mode === 'login') {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
      setLoading(false)
      if (authError) setError(authError.message)
      return
    }

    const { data, error: authError } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (authError) {
      setError(authError.message)
      return
    }
    if (!data.session) {
      setInfo('Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.')
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-surface-100 px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 10.5 12 4l9 6.5" stroke="var(--color-on-brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 9.5V20h14V9.5" stroke="var(--color-on-brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9.5 14.5l2 2 4-4.5" stroke="var(--color-on-brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="text-center">
          <h1 className="text-2xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
            Tarefas da Casa
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{mode === 'login' ? 'Entre com sua conta' : 'Crie sua conta'}</p>
        </div>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-5">
        <div className="flex rounded-full bg-surface-300 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-full py-2 text-sm font-semibold ${
              mode === 'login' ? 'bg-surface-200 text-ink shadow-sm' : 'text-ink-muted'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`flex-1 rounded-full py-2 text-sm font-semibold ${
              mode === 'signup' ? 'bg-surface-200 text-ink shadow-sm' : 'text-ink-muted'
            }`}
          >
            Criar conta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="E-mail"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-md border border-border bg-surface-200 px-3 py-2 text-sm outline-border-strong"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Senha"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-md border border-border bg-surface-200 px-3 py-2 text-sm outline-border-strong"
          />

          {error && <p className="text-sm text-negative-500">{error}</p>}
          {info && <p className="text-sm text-positive-500">{info}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-md bg-brand-500 px-3 py-2 text-sm font-semibold text-on-brand disabled:opacity-60"
          >
            {loading ? 'Enviando...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-ink-muted">Organize as tarefas da casa entre os moradores</p>
    </div>
  )
}
