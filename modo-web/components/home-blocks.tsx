import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/cn"
import type { HomeBlockDto } from "@/types/home-blocks"
import type { ItemDto } from "@/types/item"

interface HomeBlocksProps {
  blocks?: HomeBlockDto[]
}

function ProductGalleryCard({ item }: { item: ItemDto }) {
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
      ? "ARCHIVE"
      : null

  return (
    <Link href={`/shop/${item.slug}`} className="group block space-y-2.5">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <Image
          src={cover}
          alt={item.title}
          fill
          sizes="(min-width: 1024px) 24vw, 50vw"
          className="object-cover object-center transition-transform duration-700 group-hover:scale-103"
        />
        {badgeLabel && (
          <div className="absolute top-3 right-3">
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
}

export function HomeBlocks({ blocks = [] }: HomeBlocksProps) {
  if (!blocks || blocks.length === 0) return null

  return (
    <div className="space-y-20 py-10">
      {blocks.map((block, blockIndex) => {
        const items = (block.items || []) as ItemDto[]
        if (!items || items.length === 0) return null

        // First block uses the asymmetric 4-column editorial spotlight matching the design mockup
        if (blockIndex === 0) {
          return (
            <div key={block._id} className="space-y-20">
              {/* Centered Editorial Quote Interstitial */}
              <div className="container-virga py-10 sm:py-16">
                <p className="font-heading text-2xl sm:text-3xl font-normal text-center text-foreground max-w-xl mx-auto leading-snug">
                  &ldquo;Wear and presence are to daily ritual what light and patience are to enduring craft.&rdquo;
                </p>
              </div>

              {/* Asymmetric 1 + 3 Featured Row */}
              <section className="container-virga">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-3 space-y-4">
                    <h2 className="font-heading text-2xl sm:text-3xl font-normal text-foreground">
                      {block.heading}
                    </h2>
                    {block.blurb && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {block.blurb}
                      </p>
                    )}
                    <div className="pt-2">
                      <Button
                        asChild
                        variant="outline"
                        className="rounded-none h-10 px-6 text-[10px] font-semibold uppercase tracking-[0.16em] border-foreground text-foreground hover:bg-foreground hover:text-background"
                      >
                        <Link href="/shop">View All Pieces</Link>
                      </Button>
                    </div>
                  </div>

                  <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {items.slice(0, 3).map((item) => (
                      <ProductGalleryCard key={item._id} item={item} />
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )
        }

        // Subsequent blocks use clean 4-column gallery grid
        return (
          <section key={block._id} className="container-virga space-y-8 pt-6 border-t border-border/60">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-heading text-2xl sm:text-3xl font-normal text-foreground">
                  {block.heading}
                </h2>
                {block.blurb && (
                  <p className="text-xs text-muted-foreground max-w-lg">{block.blurb}</p>
                )}
              </div>
              <Link
                href="/shop"
                className="text-[11px] uppercase tracking-[0.16em] text-foreground hover:opacity-70 underline underline-offset-4"
              >
                Explore All
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {items.slice(0, 4).map((item) => (
                <ProductGalleryCard key={item._id} item={item} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default HomeBlocks
