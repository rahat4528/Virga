"use client"

import { useState } from "react"
import Image from "next/image"

interface ItemGalleryProps {
  gallery: Array<{ src: string; alt?: string; isCover?: boolean }>
  title: string
}

export function ItemGallery({ gallery = [], title }: ItemGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  const images = gallery.length > 0 ? gallery : [{ src: "/placeholder.jpg", alt: title }]
  const activeImage = images[activeIndex] || images[0]

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4">
      {/* Left Thumbnail Rail */}
      {images.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[600px] scrollbar-none">
          {images.map((img, idx) => (
            <button
              key={`${img.src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative flex-shrink-0 w-16 h-20 sm:w-20 sm:h-24 overflow-hidden bg-muted border transition-colors ${
                activeIndex === idx
                  ? "border-foreground"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <Image
                src={img.src}
                alt={img.alt || `${title} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Gallery Image */}
      <div className="relative flex-1 aspect-[4/5] overflow-hidden bg-muted">
        <Image
          src={activeImage.src}
          alt={activeImage.alt || title}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center transition-opacity duration-300"
        />

        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-background/90 px-2.5 py-1 text-[10px] font-mono text-foreground border border-border/60">
            {activeIndex + 1} / {images.length}
          </div>
        )}
      </div>
    </div>
  )
}

export default ItemGallery
