import { Eye, Image as ImageIcon } from 'lucide-react'
import { useState, type HTMLAttributes } from 'react'

import { ResponsiveImage } from '@/components/common/responsive-image'
import { Modal, ModalContent, ModalTitle, ModalTrigger } from '@/components/ui/modal'
import { cn } from '@/lib/utils'

type MediaPlaceholderProps = HTMLAttributes<HTMLDivElement> & {
  label?: string
  hint?: string
  src?: string
  srcSet?: string
  sizes?: string
  alt?: string
  aspect?: 'video' | 'wide' | 'square'
  cropBottom?: boolean
  preview?: boolean
  loading?: 'eager' | 'lazy'
  fetchPriority?: 'high' | 'low' | 'auto'
  className?: string
}

const aspectClassMap = {
  video: 'aspect-video',
  wide: 'aspect-16/10',
  square: 'aspect-square',
} as const

export function MediaPlaceholder({
  label = 'Visual coming soon',
  hint,
  src,
  srcSet,
  sizes = '100vw',
  alt = label,
  aspect = 'wide',
  cropBottom = false,
  preview = false,
  loading = 'lazy',
  fetchPriority = 'auto',
  className,
  ...props
}: MediaPlaceholderProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  return (
    <div
      {...props}
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-(--card-radius) border border-border bg-card',
        aspectClassMap[aspect],
        className,
      )}
    >
      {src ? (
        <>
          <ResponsiveImage
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            loading={loading}
            fetchPriority={fetchPriority}
            decoding="async"
            className="absolute inset-0 size-full"
            imageClassName={cn(
              'absolute inset-0 size-full object-cover',
              cropBottom && 'media-image--trim-bottom',
            )}
          />

          {preview ? (
            <Modal open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
              <ModalTrigger
                className="ds-icon-control absolute right-3 top-3 z-10 inline-flex size-10 bg-background/85 text-accent shadow-sm backdrop-blur-sm hover:border-border-strong hover:bg-surface-hover hover:text-highlight active:scale-90"
                aria-label={`Preview ${label}`}
                title={`Preview ${label}`}
              >
                <Eye className="size-4" aria-hidden="true" />
              </ModalTrigger>
              <ModalContent className="max-w-6xl bg-background/95 p-3 sm:p-4">
                <ModalTitle className="sr-only">Preview {label}</ModalTitle>
                <ResponsiveImage
                  src={src}
                  srcSet={srcSet}
                  sizes="(max-width: 1280px) 90vw, 72rem"
                  alt={alt}
                  loading="eager"
                  decoding="async"
                  className="w-full"
                  imageClassName={cn(
                    'max-h-[82vh] w-full object-contain',
                    cropBottom && 'media-image--trim-bottom',
                  )}
                />
              </ModalContent>
            </Modal>
          ) : null}
        </>
      ) : (
        <>
          <div aria-hidden="true" className="media-placeholder-grid absolute inset-0 opacity-70" />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-0 h-32 w-3/4 -translate-x-1/2 bg-primary-surface blur-2xl"
          />

          <div className="relative z-10 flex flex-col items-center gap-3 px-6 py-8 text-center">
            <span className="ds-icon-control">
              <ImageIcon className="size-4" aria-hidden="true" />
            </span>
            <div className="content-stack-xs items-center">
              <p className="type-overline">{label}</p>
              {hint ? <p className="type-caption max-w-64">{hint}</p> : null}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
