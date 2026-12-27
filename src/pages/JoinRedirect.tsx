import { useEffect } from 'react'
import { Navigate, useParams } from 'react-router'

import { useAuth } from '../context/AuthContext'

// Link de convite compartilhável (ex: /entrar/AB12CD). Guarda o código e manda
// para o login (se precisar criar conta) ou direto para a tela de entrar na
// casa, que lê o código pendente e já abre pronto para confirmar.
export function JoinRedirect() {
  const { code } = useParams()
  const { session, loading } = useAuth()

  useEffect(() => {
    if (code) sessionStorage.setItem('pending-invite-code', code.toUpperCase())
  }, [code])

  if (loading) return null

  return <Navigate to={session ? '/' : '/login'} replace />
}
