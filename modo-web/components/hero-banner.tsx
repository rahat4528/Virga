import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import type { HeroBannerDto } from "@/types/home-blocks"

interface HeroBannerProps {
  initialBanner?: HeroBannerDto | null
}

export function HeroBanner({ initialBanner }: HeroBannerProps) {
  const headline = initialBanner?.headline || "Considered pieces for quiet living"
  const subline =
    initialBanner?.subline ||
    "Sculptural silhouettes, unbleached linen, and double-faced virgin wool crafted in small batches."
  const backdrop = initialBanner?.backdrop || "/elegant-fashion-model-in-minimalist-setting.jpg"
  const primaryCta = initialBanner?.primaryCta || { label: "Shop Now", href: "/shop" }

  return (
    <section className="bg-background py-10 sm:py-16 lg:py-20">
      <div className="container-virga">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Clean Editorial Serif Copy + Single Ink CTA */}
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-normal tracking-tight text-foreground leading-[1.06]">
              {headline}
            </h1>

            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              {subline}
            </p>

            <div className="pt-2">
              <Button
                asChild
                className="rounded-none h-11 px-8 text-[10px] font-semibold uppercase tracking-[0.18em] bg-foreground text-background hover:bg-foreground/90"
              >
                <Link href={primaryCta.href}>{primaryCta.label}</Link>
              </Button>
            </div>
          </div>

          {/* Right: Tall Crisp Gallery Photograph */}
          <div className="lg:col-span-6 lg:col-start-7 order-1 lg:order-2">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
              <Image
                src={backdrop}
                alt={headline}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover object-center transition-transform duration-700 hover:scale-102"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroBanner
