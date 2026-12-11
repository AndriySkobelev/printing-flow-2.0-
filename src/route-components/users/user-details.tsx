import { useContext } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { type Id } from 'convex/_generated/dataModel'
import { SUPER_ADMIN } from '@/constants/roles'
import { AuthContext } from '@/contexts/auth'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useCan } from '@/hooks/use-can'
import { UserProfile } from '@/route-components/user-profile'
import { UserHeader } from '@/route-components/user-profile/components/user-header'
import { ApprovalBadge } from './components/approval-badge'
import { useGetUserById } from './queries'
import { useConfirmDeleteUser } from './actions'

export const UserDetails = ({ userId }: { userId: Id<'users'> }) => {
  const navigate = useNavigate()
  const { user: me } = useContext(AuthContext)
  const { data: user, isLoading } = useGetUserById(userId)
  const confirmDelete = useConfirmDeleteUser()
  const can           = useCan()
  const canEdit       = can('/app/users', 'edit')
  const canDelete     = can('/app/users', 'delete')

  const goBack = () => navigate({ to: '/app/users' })

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><Spinner className="h-5 w-5" /></div>
  }

  if (!user) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3">
        <p className="text-sm text-muted-foreground">Користувача не знайдено</p>
        <Button variant="outline" size="sm" onClick={goBack}><ArrowLeft /> До списку</Button>
      </div>
    )
  }

  return (
    <UserProfile
      key={user._id}
      user={user}
      canEdit={canEdit}
      header={
        <div className="flex flex-col gap-6">
          <Button
            variant="ghost"
            className="h-auto w-fit gap-1 p-0 text-[13px] font-normal text-muted-foreground hover:bg-transparent hover:text-foreground has-[>svg]:px-0"
            onClick={goBack}
          >
            <ArrowLeft className="size-3.5" /> Користувачі
          </Button>
          <UserHeader
            user={user}
            badges={<ApprovalBadge user={user} canApprove={me?.role === SUPER_ADMIN} />}
            actions={canDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="text-[13px] text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => confirmDelete(user, goBack)}
              >
                <Trash2 size={14} /> Видалити
              </Button>
            )}
          />
        </div>
      }
    />
  )
}
