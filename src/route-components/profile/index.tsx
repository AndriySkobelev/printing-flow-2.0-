import { LogOut } from 'lucide-react'
import { useAuthActions } from '@convex-dev/auth/react'
import { useAuth } from '@/hooks/auth-hooks'
import { Button } from '@/components/ui/button'
import { UserProfile } from '@/route-components/user-profile'
import { UserHeader } from '@/route-components/user-profile/components/user-header'

const Profile = () => {
  const { user } = useAuth()
  const { signOut } = useAuthActions()

  if (!user) return null

  return (
    <UserProfile
      user={user}
      isSelf
      canEdit
      header={<UserHeader user={user} />}
      navFooter={
        <Button
          variant="ghost"
          onClick={() => signOut()}
          className="h-auto justify-start gap-2 px-2.5 py-2 text-[13.5px] font-normal text-destructive hover:bg-destructive/10 hover:text-destructive lg:mt-3"
        >
          <LogOut size={15} /> Вийти
        </Button>
      }
    />
  )
}

export default Profile
