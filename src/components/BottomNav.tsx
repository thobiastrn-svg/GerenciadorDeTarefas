import type { ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 11l9-8 9 8M5 10v10h14V10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M4 21v-1a8 8 0 0 1 16 0v1" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function NavItem({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex flex-col items-center gap-0.5 rounded-md px-3 py-1 text-ink-muted ${
          isActive ? 'font-semibold text-ink' : 'hover:text-ink'
        }`
      }
    >
      {icon}
      <span className="text-xs">{label}</span>
    </NavLink>
  )
}

export function BottomNav() {
  const navigate = useNavigate()
  const location = useLocation()

  function handleAddTask() {
    if (location.pathname === '/') {
      navigate('/?add=1', { replace: true })
    } else {
      navigate('/?add=1')
    }
  }

  return (
    <div
      className="sticky bottom-0 flex justify-center bg-surface-100 pt-2"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 16px)' }}
    >
      <div className="flex w-[390px] max-w-[96vw] items-center justify-between rounded-t-2xl border-t border-border bg-surface-200 px-3 py-2 shadow-[0_16px_40px_rgba(23,26,33,0.14)]">
        <div className="flex flex-1 justify-around gap-1">
          <NavItem to="/" label="Hoje" icon={<HomeIcon />} />
          <NavItem to="/categorias" label="Categorias" icon={<GridIcon />} />
        </div>
        <button
          type="button"
          onClick={handleAddTask}
          aria-label="Nova tarefa"
          className="mx-3 flex h-12 w-12 shrink-0 -translate-y-2.5 items-center justify-center rounded-full bg-brand-500 text-on-brand shadow-[0_6px_16px_rgba(23,26,33,0.08)]"
        >
          <PlusIcon />
        </button>
        <div className="flex flex-1 justify-around gap-1">
          <NavItem to="/tarefas" label="Tarefas" icon={<ListIcon />} />
          <NavItem to="/perfil" label="Perfil" icon={<UserIcon />} />
        </div>
      </div>
    </div>
  )
}
