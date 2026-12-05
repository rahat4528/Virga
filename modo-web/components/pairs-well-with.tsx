import Link from "next/link"
import Image from "next/image"
import { formatPrice } from "@/lib/cn"
import type { ItemDto } from "@/types/item"

interface PairsWellWithProps {
  items: ItemDto[]
}

export function PairsWellWith({ items = [] }: PairsWellWithProps) {
  if (!items || items.length === 0) return null

  return (
    <section className="pt-14 border-t border-border/70 space-y-6">
      <h3 className="font-heading text-2xl font-normal tracking-tight text-foreground">
        Pairs Well With
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-6">
        {items.slice(0, 4).map((item) => {
          const cover =
            item.gallery?.find((g) => g.isCover)?.src ||
            item.gallery?.[0]?.src ||
            "/placeholder.jpg"

          return (
            <Link
              key={item._id}
              href={`/shop/${item.slug}`}
              className="group block space-y-2.5"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                <Image
                  src={cover}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-103"
                />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs sm:text-sm font-medium text-foreground group-hover:text-muted-foreground transition-colors line-clamp-1">
                  {item.title}
                </h4>
                <p className="text-xs font-medium text-foreground">
                  {formatPrice(item.price)}
                </p>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default PairsWellWith
