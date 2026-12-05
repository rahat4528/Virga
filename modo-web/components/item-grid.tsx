import Link from "next/link"
import Image from "next/image"
import { formatPrice } from "@/lib/cn"
import type { ItemDto } from "@/types/item"

interface ItemGridProps {
  items: ItemDto[]
}

export function ItemGrid({ items }: ItemGridProps) {
  if (!items || items.length === 0) {
    return (
      <div className="py-24 text-center space-y-4">
        <p className="font-heading text-2xl font-normal text-foreground">No pieces match your criteria</p>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
          Adjust your search keywords or reset active filters to view our full collection.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
      {items.map((item) => {
        const cover =
          item.gallery?.find((g) => g.isCover)?.src ||
          item.gallery?.[0]?.src ||
          "/placeholder.jpg"
        const hasDiscount = item.listPrice && item.listPrice > item.price
        const badgeLabel =
          item.state === "sold-out"
            ? "SOLD OUT"
            : item.isFresh
            ? "NEW"
            : hasDiscount
            ? "SALE"
            : null

        return (
          <Link
            key={item._id}
            href={`/shop/${item.slug}`}
            className="group block space-y-2.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-foreground"
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-muted">
              <Image
                src={cover}
                alt={item.title}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-103"
              />

              {badgeLabel && (
                <div className="absolute top-3 right-3 z-10">
                  <span className="bg-foreground text-background text-[9px] uppercase font-medium tracking-[0.16em] px-2.5 py-1 inline-block">
                    {badgeLabel}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-0.5">
              <h3 className="text-xs sm:text-sm font-medium text-foreground group-hover:text-muted-foreground transition-colors line-clamp-1">
                {item.title}
              </h3>
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{formatPrice(item.price)}</span>
                {hasDiscount && (
                  <span className="line-through">{formatPrice(item.listPrice!)}</span>
                )}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

export default ItemGrid
