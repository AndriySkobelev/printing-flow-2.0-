type Props = {
  label: string
  value: number
}

export const MonthStat = ({ label, value }: Props) => (
  <div className="flex flex-col">
    <span className="text-[11px] text-fg-subtle">{label}</span>
    <span className="text-xl font-semibold tabular-nums">{value}</span>
  </div>
)
