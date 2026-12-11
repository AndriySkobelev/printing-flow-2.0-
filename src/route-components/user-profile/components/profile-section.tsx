import { type Id } from 'convex/_generated/dataModel'
import { ROLE_LABELS, SUPER_ADMIN, USER_ROLES, type UserRole } from '@/constants/roles'
import { getRoleLabel } from '@/constants/page-roles'
import { SettingsSection } from '@/components/settings/settings-section'
import { UserDetailsForm, type UserDetailsFormType } from '../forms/user-details-form'
import { useUpdateProfile, useUpdateUser } from '../actions'
import { useGetRoles } from '../queries'
import { type SectionProps } from '../types'

// Built-in roles go by their key, custom ones by id.
const toRoleData = (key?: string) =>
  !key ? {}
  : USER_ROLES.includes(key as UserRole) ? { role: key as UserRole }
  : { roleId: key as Id<'roles'> }

export const ProfileSection = ({ user, isSelf, canEdit }: SectionProps) => {
  const { mutate: updateProfile, isPending: isProfilePending } = useUpdateProfile()
  const { mutate: updateUser, isPending: isUserPending } = useUpdateUser()
  const { data: roles = [] } = useGetRoles(!isSelf)

  const roleOptions = isSelf ? undefined : [
    { value: SUPER_ADMIN as string, label: ROLE_LABELS[SUPER_ADMIN] },
    ...roles.map(r => ({ value: r.key, label: r.name })),
  ]

  const handleSubmit = ({ role, ...values }: UserDetailsFormType, reset: () => void) =>
    isSelf
      ? updateProfile(values, { onSuccess: reset })
      : updateUser({ id: user._id, data: { ...values, ...toRoleData(role) } }, { onSuccess: reset })

  return (
    <SettingsSection>
      <UserDetailsForm
        key={user._id}
        user={user}
        role={user.roleId ?? user.role}
        roleOptions={roleOptions}
        roleLabel={getRoleLabel(user)}
        readOnly={!canEdit}
        isPending={isProfilePending || isUserPending}
        onSubmit={handleSubmit}
      />
    </SettingsSection>
  )
}
