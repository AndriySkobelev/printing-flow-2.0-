type Props = {
  label: React.ReactNode
  count: number
}

export const TabLabel = ({ label, count }: Props) => (
  <>
    {label}
    <span className="rounded-full bg-chip-strong px-1.5 text-[11.5px] font-medium text-fg-secondary tabular-nums">{count}</span>
  </>
)
