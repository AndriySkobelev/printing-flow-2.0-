import { type Doc } from 'convex/_generated/dataModel'

export type ProfileUser = Doc<'users'> & { roleName?: string; rolePages?: string[] }

export type SectionProps = {
  user: ProfileUser
  // Own profile: saved via updateCurrentUser, role and page access are read-only.
  isSelf: boolean
  canEdit: boolean
}

export type UserProfileSection = {
  value: string
  label: string
  isVisible?: (user: ProfileUser) => boolean
  Component: React.ComponentType<SectionProps>
}
