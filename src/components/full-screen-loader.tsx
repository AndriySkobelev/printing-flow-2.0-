import { LogoLoader } from '@/components/logo-loader'
import { useHoldBootSplash } from '@/lib/boot-splash'

export const FullScreenLoader = () => {
  useHoldBootSplash()
  return (
    <div className="flex h-screen w-screen items-center justify-center">
      <LogoLoader />
    </div>
  )
}
