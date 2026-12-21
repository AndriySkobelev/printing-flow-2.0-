import { useState, memo, useMemo } from 'react'
import Image from 'rc-image'
import 'rc-image/assets/index.css'
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type AttachedFile = { url?: string; name?: string; contentType?: string } | string

const imageRegex = /\.(png|jpe?g|gif|bmp|tiff?|ico|webp|svg|heic|heif)(\?.*)?$/i

export const getUrl = (file: AttachedFile): string =>
  typeof file === 'string' ? file : (file?.url ?? '')

const getContentType = (file: AttachedFile): string | undefined =>
  typeof file === 'string' ? undefined : file?.contentType

export const isImage = (file: AttachedFile) => {
  const ct = getContentType(file)
  if (ct) return ct.startsWith('image/')
  return imageRegex.test(getUrl(file))
}

// swap in lucide icons for rc-image's built-in ones, to match the rest of the app
const previewIcons = {
  left:  <ChevronLeft className="size-5" />,
  right: <ChevronRight className="size-5" />,
  close: <X className="size-5" />,
}

// zoom controls only, no rotate/flip, per how this app's viewer is meant to behave; callers may add their own
type ToolbarInfo = { current?: number; transform: { scale: number }; actions: { onZoomIn: () => void; onZoomOut: () => void } }

const renderZoomToolbar = (extra?: (current: number) => React.ReactNode) => (_: unknown, { current = 0, transform, actions }: ToolbarInfo) => (
  <div className="flex items-center gap-1 rounded-full bg-black/40 px-1.5 py-1 text-white">
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={transform.scale <= 1}
      onClick={actions.onZoomOut}
      className="rounded-full text-white hover:bg-white/20 hover:text-white disabled:opacity-30"
    >
      <ZoomOut className="size-4" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={actions.onZoomIn}
      className="rounded-full text-white hover:bg-white/20 hover:text-white"
    >
      <ZoomIn className="size-4" />
    </Button>
    {extra?.(current)}
  </div>
)

type LightboxState = {
  current: number
  visible: boolean
  open: (index: number) => void
  onVisibleChange: (visible: boolean) => void
  onChangeCurrent: (current: number) => void
}

export const useLightbox = (): LightboxState => {
  const [current, setCurrent] = useState(0)
  const [visible, setVisible] = useState(false)
  return {
    current,
    visible,
    open: index => { setCurrent(index); setVisible(true) },
    onVisibleChange: setVisible,
    onChangeCurrent: setCurrent,
  }
}

// Marks the viewer's portals (body-level, outside any open dialog) so an open
// Radix dialog lets them be clicked — see LIGHTBOX_CLASS handling in MyDialog.
export const LIGHTBOX_CLASS = 'app-lightbox'

// shared by every "click a thumbnail to zoom" spot in the app — a full-screen,
// swipeable/zoomable image viewer (pan, wheel zoom, pinch, double-click zoom)
type LightboxGroupProps = {
  images: string[]
  lightbox: LightboxState
  // Extra toolbar controls for the image being viewed. The toolbar outlives
  // closing by its fade-out; isViewerOpen turns false as soon as that starts.
  toolbarExtra?: (current: number, isViewerOpen: boolean) => React.ReactNode
}

export const LightboxGroup = ({ images, lightbox, toolbarExtra }: LightboxGroupProps) => (
  <Image.PreviewGroup
    items={images}
    icons={previewIcons}
    preview={{
      rootClassName:   LIGHTBOX_CLASS,
      visible:         lightbox.visible,
      current:         lightbox.current,
      onVisibleChange: lightbox.onVisibleChange,
      onChange:        lightbox.onChangeCurrent,
      toolbarRender:   renderZoomToolbar(toolbarExtra && (current => toolbarExtra(current, lightbox.visible))),
      scaleStep:       0.5,
      maxScale:        4,
    }}
  >
    {null}
  </Image.PreviewGroup>
)

type Props = {
  files: AttachedFile[]
  className?: string
  thumbClassName?: string
  renderOverlay?: (url: string) => React.ReactNode
  renderLightboxExtra?: (url: string, isViewerOpen: boolean) => React.ReactNode
}

export const ImagesSection = memo(({ files, className, thumbClassName, renderOverlay, renderLightboxExtra }: Props) => {
  const lightbox = useLightbox()

  const images = useMemo(() => files.filter(isImage), [files])
  const imageUrls = useMemo(() => images.map(getUrl), [images])

  if (images.length === 0) return null

  return (
    <section className={cn('px-3', className)}>
      <div className="flex gap-2 overflow-x-auto">
        {images.map((file, index) => {
          const url = getUrl(file)
          return (
            <div key={`${url}-${index}`} className="group/thumb relative flex flex-none">
              <Button
                type="button"
                variant="ghost"
                onClick={() => lightbox.open(index)}
                className={cn('group relative size-20 flex-none overflow-hidden rounded-lg border bg-muted p-0 transform-gpu', thumbClassName)}
              >
                <img src={url} alt="" decoding="async" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <ZoomIn className="size-5 text-white" />
                </div>
              </Button>
              {renderOverlay?.(url)}
            </div>
          )
        })}
      </div>
      <LightboxGroup
        images={imageUrls}
        lightbox={lightbox}
        toolbarExtra={renderLightboxExtra && ((current, isViewerOpen) => renderLightboxExtra(imageUrls[current], isViewerOpen))}
      />
    </section>
  )
})
