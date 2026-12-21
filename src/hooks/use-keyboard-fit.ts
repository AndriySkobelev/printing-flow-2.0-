import { useEffect, useLayoutEffect, useState } from 'react'

const MIN_KEYBOARD_HEIGHT = 100
const TOP_GAP = 8

type Fit = { bottom: number; height: number }

// Position for a bottom sheet that keeps it exactly between the top of the
// screen and the on-screen keyboard; undefined while the keyboard is closed.
export const useKeyboardFit = (enabled: boolean): Fit | undefined => {
  const [fit, setFit] = useState<Fit>()

  useEffect(() => {
    const viewport = window.visualViewport
    if (!enabled || !viewport) return

    const update = () => {
      // Pinch zoom shrinks the visual viewport too.
      const isKeyboardOpen = viewport.scale <= 1.01 && window.innerHeight - viewport.height > MIN_KEYBOARD_HEIGHT
      if (!isKeyboardOpen) return setFit(undefined)

      const bottom = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
      const height = viewport.height - TOP_GAP
      setFit(prev => (prev?.bottom === bottom && prev.height === height ? prev : { bottom, height }))
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      setFit(undefined)
    }
  }, [enabled])

  // The browser reveals the focused field before the sheet shrinks, so the
  // field can end up below the new edge.
  const height = fit?.height
  useLayoutEffect(() => {
    if (height && document.activeElement instanceof HTMLInputElement)
      document.activeElement.scrollIntoView({ block: 'center' })
  }, [height])

  return fit
}
