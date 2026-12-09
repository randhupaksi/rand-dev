import type { ImgHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

type ResponsiveImageProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'srcSet' | 'sizes' | 'alt' | 'className'
> & {
  src: string
  srcSet?: string
  highDensityJpegSrcSet?: string
  sizes?: string
  alt: string
  className?: string
  imageClassName?: string
}

export function ResponsiveImage({
  src,
  srcSet,
  highDensityJpegSrcSet,
  sizes = '100vw',
  alt,
  className,
  imageClassName,
  ...imageProps
}: ResponsiveImageProps) {
  return (
    <picture className={cn('block', className)}>
      {highDensityJpegSrcSet ? (
        <source
          media="(min-width: 1100px) and (min-resolution: 1.5dppx)"
          type="image/jpeg"
          srcSet={highDensityJpegSrcSet}
          sizes={sizes}
        />
      ) : null}
      {srcSet ? <source type="image/webp" srcSet={srcSet} sizes={sizes} /> : null}
      <img src={src} alt={alt} className={cn(imageClassName)} {...imageProps} />
    </picture>
  )
}
