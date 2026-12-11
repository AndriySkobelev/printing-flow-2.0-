import { useMutation } from '@tanstack/react-query'
import { useConvexMutation } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { toast } from 'sonner'

const onError = (e: Error) => toast.error(`Помилка: ${e.message}`, { duration: 3000, position: 'top-center' })
const success = (msg: string) => () => toast.success(msg, { duration: 3000, position: 'top-center' })

export const useUpdateProfile = () =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.users.updateCurrentUser),
    onSuccess: success('Профіль оновлено.'),
    onError,
  })

export const useUpdateUser = () =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.users.updateUser),
    onSuccess: success('Користувача оновлено.'),
    onError,
  })

export const useUpdateSeamstressData = () =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.users.updateSeamstressData),
    onSuccess: success('Дані оновлено.'),
    onError,
  })

export const useSetWorkCalendarDays = () =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.workCalendar.setWorkCalendarDays),
    onError,
  })

export const useDeleteWorkCalendarEntry = () =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.workCalendar.deleteWorkCalendarEntry),
    onError,
  })
