import { useEffect, useState } from 'react'

// Unzoomed width of the photo in the open image viewer. Viewers that were
// closed stay in the DOM hidden, hence the visibility check.
export const useViewerImageWidth = (enabled: boolean, imageUrl: string) => {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const image = [...document.querySelectorAll<HTMLElement>('.rc-image-preview-img')]
      .find(el => !!el.closest<HTMLElement>('.rc-image-preview-wrap')?.offsetWidth)
    if (!image) return

    const update = () => {
      // Zero until the photo has loaded.
      if (image.offsetWidth > 0) setWidth(image.offsetWidth)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(image)
    return () => observer.disconnect()
  }, [enabled, imageUrl])

  return width
}
