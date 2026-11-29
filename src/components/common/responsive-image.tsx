import type { ImgHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

type ResponsiveImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'sizes' | 'alt' | 'className'
> & {
  src: string
  srcSet?: string
  sizes?: string
  alt: string
  className?: string
  imageClassName?: string
}

export function ResponsiveImage({
  src,
  srcSet,
  sizes = '100vw',
  alt,
  className,
  imageClassName,
  ...imageProps
}: ResponsiveImageProps) {
  return (
    <picture className={cn('block', className)}>
      {srcSet ? <source type="image/webp" srcSet={srcSet} sizes={sizes} /> : null}
      <img src={src} alt={alt} className={cn(imageClassName)} {...imageProps} />
    </picture>
  )
}
