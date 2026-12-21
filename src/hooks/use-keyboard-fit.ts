import { useEffect, useLayoutEffect, useState } from 'react'

const MIN_KEYBOARD_HEIGHT = 100
const TOP_GAP = 8

type Fit = { bottom: number; maxHeight: number }

// Keeps a bottom sheet between the top of the screen and the on-screen keyboard
// where the keyboard covers the page (iOS). Android resizes the page itself, see
// `interactive-widget` in __root, so this stays undefined there.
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
      const maxHeight = viewport.height - TOP_GAP
      setFit(prev => (prev?.bottom === bottom && prev.maxHeight === maxHeight ? prev : { bottom, maxHeight }))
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
  const maxHeight = fit?.maxHeight
  useLayoutEffect(() => {
    const field = document.activeElement
    if (maxHeight && (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
      field.scrollIntoView({ block: 'center' })
  }, [maxHeight])

  return fit
}
