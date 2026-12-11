import { TabsContent } from '@/components/ui/tabs'
import { SettingsLayout } from '@/components/settings/settings-layout'
import { USER_PROFILE_SECTIONS } from './sections'
import { type ProfileUser } from './types'

type Props = {
  user: ProfileUser
  header: React.ReactNode
  isSelf?: boolean
  canEdit?: boolean
  navFooter?: React.ReactNode
}

export const UserProfile = ({ user, header, isSelf = false, canEdit = false, navFooter }: Props) => {
  const sections = USER_PROFILE_SECTIONS.filter(s => s.isVisible?.(user) ?? true)

  return (
    <SettingsLayout header={header} nav={sections} defaultValue={sections[0].value} navFooter={navFooter}>
      {sections.map(({ value, Component }) => (
        <TabsContent key={value} value={value}>
          <Component user={user} isSelf={isSelf} canEdit={canEdit} />
        </TabsContent>
      ))}
    </SettingsLayout>
  )
}
