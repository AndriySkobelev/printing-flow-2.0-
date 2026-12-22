import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { LogoLoader } from '@/components/logo-loader'
import { getBootHolds, subscribeBootHolds } from '@/lib/boot-splash'
import { cn } from '@/lib/utils'

// The moment of the first cycle when every letter is written and filled.
const LOGO_WRITTEN_MS = 2400
// Lets the next loader mount when one hands over to another, e.g. route
// pending to the auth check, so the splash does not leave in between.
const SETTLE_MS = 150

// Rendered into the static shell, so the logo starts drawing before any script
// runs and hydration keeps the same animation going.
export const BootSplash = () => {
  const ref = useRef<HTMLDivElement>(null)
  const held = useSyncExternalStore(subscribeBootHolds, getBootHolds, () => 0) > 0
  const [written, setWritten] = useState(false)
  const [phase, setPhase] = useState<'shown' | 'fading' | 'gone'>('shown')

  useEffect(() => {
    const elapsed = Number(ref.current?.getAnimations({ subtree: true })[0]?.currentTime ?? 0)
    const timer = setTimeout(() => setWritten(true), Math.max(0, LOGO_WRITTEN_MS - elapsed))
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!written || held || phase !== 'shown') return
    const timer = setTimeout(() => setPhase('fading'), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [written, held, phase])

  if (phase === 'gone') return null

  return (
    <div
      ref={ref}
      className={cn(
        'fixed inset-0 z-[100] flex items-center justify-center bg-surface-page transition-opacity duration-500',
        phase === 'fading' && 'pointer-events-none opacity-0',
      )}
      onTransitionEnd={e => e.target === e.currentTarget && setPhase('gone')}
    >
      <LogoLoader className="boot-splash-logo" />
    </div>
  )
}
