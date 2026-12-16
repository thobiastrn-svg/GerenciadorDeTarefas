import { NavLink, Outlet } from 'react-router'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const navItems = [
  { to: '/', label: 'Tarefas', end: true },
  { to: '/categorias', label: 'Categorias' },
]

export function AppLayout() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <span className="font-semibold text-gray-900">Tarefas da Casa</span>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span>{user?.email}</span>
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="rounded-md border border-gray-300 px-3 py-1 hover:bg-gray-100"
            >
              Sair
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-3xl gap-4 px-4 text-sm">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `border-b-2 px-1 py-2 ${
                  isActive
                    ? 'border-violet-600 font-medium text-violet-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
