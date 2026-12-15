import { useMutation } from '@tanstack/react-query'
import { useConvexMutation } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { toast } from 'sonner'

export const useCreateBrandingLog = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.branding.createBrandingLog),
    onSuccess: () => {
      toast.success('Збережено')
      onSuccess?.()
    },
    onError: (e: Error) => toast.error(e.message),
  })

export const useUpdateBrandingTask = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.branding.updateBrandingTask),
    onSuccess: () => {
      toast.success('Збережено')
      onSuccess?.()
    },
    onError: (e: Error) => toast.error(e.message),
  })

export const useAddFilesToOrder = () =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.branding.addFilesToOrder),
    onSuccess: (added: number) => {
      toast.success(added === 1 ? 'Фото додано' : `Додано фото: ${added}`)
    },
    onError: (e: Error) => toast.error(e.message),
  })
