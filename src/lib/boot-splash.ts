import { useEffect } from 'react'

// Full-screen loaders mounted while the app starts; the start-up splash stays
// over them until none is left.
let holds = 0
const listeners = new Set<() => void>()

const emit = () => listeners.forEach(listener => listener())

export const subscribeBootHolds = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getBootHolds = () => holds

export const useHoldBootSplash = () => {
  useEffect(() => {
    holds++
    emit()
    return () => {
      holds--
      emit()
    }
  }, [])
}
