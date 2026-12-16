import { type Priority } from '../types'

const LEVELS: Record<Priority, { label: string; lit: number; color: string }> = {
  high:   { label: 'Високий пріоритет', lit: 3, color: 'text-destructive' },
  medium: { label: 'Середній пріоритет', lit: 2, color: 'text-status-progress-dot' },
  low:    { label: 'Низький пріоритет', lit: 1, color: 'text-status-done-dot' },
}

// Top to bottom: chevrons light up from the bottom one.
const CHEVRON_TOPS = [1.5, 6, 10.5]

export const PriorityIndicator = ({ priority }: { priority: Priority }) => {
  const { label, lit, color } = LEVELS[priority]

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 12 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-3 shrink-0 self-center"
    >
      <title>{label}</title>
      {CHEVRON_TOPS.map((y, i) => (
        <path
          key={y}
          d={`M2 ${y + 4} L6 ${y} L10 ${y + 4}`}
          className={CHEVRON_TOPS.length - i <= lit ? color : 'text-fg-subtle/40'}
        />
      ))}
    </svg>
  )
}
