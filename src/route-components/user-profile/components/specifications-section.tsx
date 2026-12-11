import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SettingsSection } from '@/components/settings/settings-section'
import SeamstressForm from '../forms/seamstress-form'
import { type SectionProps } from '../types'

const FORM_ID = 'user-profile-seamstress-form'

export const SpecificationsSection = ({ user, canEdit }: SectionProps) => (
  <SettingsSection
    title="Час виготовлення специфікацій"
    action={canEdit && (
      <Button size="sm" type="submit" form={FORM_ID}>
        <Save size={14} /> Зберегти
      </Button>
    )}
  >
    <div className="p-4 md:p-6">
      <SeamstressForm
        formId={FORM_ID}
        userId={user._id}
        existing={user.developingSpecification}
        className="flex flex-col gap-2"
      />
    </div>
  </SettingsSection>
)
