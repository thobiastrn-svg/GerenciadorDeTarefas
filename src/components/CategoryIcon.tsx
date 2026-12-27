export const CATEGORY_ICONS = [
  'kitchen',
  'laundry',
  'bathroom',
  'bedroom',
  'living-room',
  'yard',
  'cleaning',
  'tag',
] as const

export type CategoryIconId = (typeof CATEGORY_ICONS)[number]

const paths: Record<CategoryIconId, string> = {
  kitchen: 'M4 10V4h16v6M4 10v10h16V10M4 10h16M9 14h6',
  laundry: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM5 4h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM7 6.5h2',
  bathroom: 'M4 12h16M6 12V5a2 2 0 0 1 2-2h1M7 12v8M17 12v8M4 16h16',
  bedroom: 'M3 11V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4M3 11h18v7H3v-7ZM3 18v2M21 18v2',
  'living-room': 'M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M3 11h18v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4ZM4 17v3M20 17v3',
  yard: 'M12 3v6M9 6a3 3 0 1 0 6 0M5 21h14M12 13v8M8 13a4 4 0 0 1 8 0',
  cleaning: 'M9 3 6 6l9 9 3-3-9-9ZM6 6 4 8M15 15l-8 8-3-3 8-8M18 6l1-1',
  tag: 'M4 4h8l8 8-8 8-8-8V4ZM8 8h.01',
}

export function CategoryIcon({ icon, className }: { icon: string | null; className?: string }) {
  const id = (icon ?? '') as CategoryIconId
  const d = paths[id]
  if (!d) return null
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export const categoryIconLabel: Record<CategoryIconId, string> = {
  kitchen: 'Cozinha',
  laundry: 'Lavanderia',
  bathroom: 'Banheiro',
  bedroom: 'Quarto',
  'living-room': 'Sala',
  yard: 'Quintal',
  cleaning: 'Limpeza',
  tag: 'Geral',
}
