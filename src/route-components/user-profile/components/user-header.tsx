import { getRoleLabel } from '@/constants/page-roles'
import { type ProfileUser } from '../types'

type Props = {
  user: ProfileUser
  badges?: React.ReactNode
  actions?: React.ReactNode
}

export const UserHeader = ({ user, badges, actions }: Props) => {
  const fullName = [user.name, user.lastName].filter(Boolean).join(' ') || 'Без імені'
  const initials = [user.name, user.lastName].filter(Boolean).map(w => w![0]).slice(0, 2).join('').toUpperCase() || '?'

  return (
    <div className="flex flex-wrap items-center gap-4">
      {user.image ? (
        <img src={user.image} alt="" className="size-14 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-[22px] font-medium text-primary-foreground select-none">
          {initials}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h1 className="truncate text-page-title">{fullName}</h1>
        <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
          {user.role ? (
            <span className="rounded-full bg-chip-strong px-2.5 py-0.5 font-medium text-fg-secondary">
              {getRoleLabel(user)}
            </span>
          ) : (
            <span className="rounded-full bg-status-progress px-2.5 py-0.5 font-medium text-status-progress-fg">
              Роль не призначена
            </span>
          )}
          {badges}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
