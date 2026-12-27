import { Outlet } from 'react-router'

import { BottomNav } from './BottomNav'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-100">
      <main className="mx-auto w-full max-w-md flex-1 px-5 pb-4 pt-6">
        <Outlet />
      </main>
      <div className="mx-auto w-full max-w-md">
        <BottomNav />
      </div>
    </div>
  )
}
