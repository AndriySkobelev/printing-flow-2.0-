import { useMutation } from '@tanstack/react-query'
import { useConvexMutation } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { type Id } from 'convex/_generated/dataModel'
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

export const useUploadOrderImage = (productionOrderId: Id<'productionOrders'>) => {
  const { mutateAsync: getUploadUrl } = useMutation({
    mutationFn: useConvexMutation(api.queries.branding.generateImageUploadUrl),
  })
  const { mutateAsync: addImage } = useMutation({
    mutationFn: useConvexMutation(api.queries.branding.addUploadedImage),
  })

  return async (file: File) => {
    try {
      const uploadUrl = await getUploadUrl({})
      const res = await fetch(uploadUrl, { method: 'POST', headers: { 'Content-Type': file.type }, body: file })
      if (!res.ok) throw new Error('Не вдалося завантажити фото')
      const { storageId } = await res.json() as { storageId: Id<'_storage'> }
      await addImage({ productionOrderId, storageId, name: file.name, contentType: file.type || undefined })
      toast.success('Фото додано')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Не вдалося завантажити фото')
    }
  }
}

export const useSaveImagePlacement = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: useConvexMutation(api.queries.branding.saveImagePlacement),
    onSuccess: () => {
      toast.success('Збережено')
      onSuccess?.()
    },
    onError: (e: Error) => toast.error(e.message),
  })
