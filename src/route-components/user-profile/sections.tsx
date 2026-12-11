import { ProfileSection } from './components/profile-section'
import { AccessSection } from './components/access-section'
import { CalendarSection } from './components/calendar-section'
import { SpecificationsSection } from './components/specifications-section'
import { type UserProfileSection } from './types'

// Order here is the order of the tabs. Role-specific sections set `isVisible`.
export const USER_PROFILE_SECTIONS: UserProfileSection[] = [
  { value: 'profile', label: 'Профіль', Component: ProfileSection },
  { value: 'calendar', label: 'Календар', Component: CalendarSection },
  { value: 'access',  label: 'Доступ',  Component: AccessSection },
  {
    value: 'specifications',
    label: 'Специфікації',
   
    isVisible: user => user.role === 'seamstress',
    Component: SpecificationsSection,
  },
]
