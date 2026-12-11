import { SettingsSection } from '@/components/settings/settings-section'
import { PageAccessEditor } from '@/route-components/users/components/page-access-editor'
import { PageAccessList } from './page-access-list'
import { type SectionProps } from '../types'

export const AccessSection = ({ user, isSelf, canEdit }: SectionProps) => (
  <SettingsSection>
    <div className="p-4 md:p-6">
      {canEdit && !isSelf ? <PageAccessEditor user={user} /> : <PageAccessList user={user} />}
    </div>
  </SettingsSection>
)
