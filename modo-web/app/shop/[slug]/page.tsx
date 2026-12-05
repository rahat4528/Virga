import { notFound } from "next/navigation"
import type { Metadata } from "next"
import TopBar from "@/components/top-bar"
import SiteFooter from "@/components/site-footer"
import ItemGallery from "@/components/item-gallery"
import ItemReviews from "@/components/item-reviews"
import ItemQuestions from "@/components/item-questions"
import PairsWellWith from "@/components/pairs-well-with"
import NewsletterBand from "@/components/newsletter-band"
import TrailNav from "@/components/trail-nav"
import dbConnect from "@/lib/db"
import Item from "@/models/Item"
import Review from "@/models/Review"
import { formatPrice } from "@/lib/cn"
import { AddToBagClient } from "./add-to-bag-client"
import type { ItemDto } from "@/types/item"

interface ItemPageProps {
  params: Promise<{ slug: string }>
}

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: ItemPageProps): Promise<Metadata> {
  await dbConnect()
  const { slug } = await params
  const item = await Item.findOne({ slug, state: "live" }).lean()
  if (!item) return { title: "Piece Not Found" }

  return {
    title: item.title,
    description: item.summary || item.description?.slice(0, 160),
    openGraph: {
      title: `${item.title} — Virga`,
      description: item.summary || item.description?.slice(0, 160),
      images: item.gallery?.[0]?.src ? [{ url: item.gallery[0].src }] : [],
    },
  }
}

export default async function ItemDetailPage({ params }: ItemPageProps) {
  await dbConnect()
  const { slug } = await params

  const itemDoc = await Item.findOne({ slug, state: { $ne: "draft" } })
    .populate("collection", "title slug")
    .populate("subCollection", "title slug")
    .lean({ virtuals: true })

  if (!itemDoc) {
    notFound()
  }

  const [reviewDocs, relatedDocs] = await Promise.all([
    Review.find({ item: itemDoc._id, isApproved: true })
      .sort({ addedAt: -1 })
      .limit(10)
      .lean(),
    Item.find({
      collection: itemDoc.collection?._id || itemDoc.collection,
      _id: { $ne: itemDoc._id },
      state: "live",
    })
      .limit(4)
      .lean({ virtuals: true }),
  ])

  const item = JSON.parse(JSON.stringify(itemDoc)) as ItemDto
  const reviews = JSON.parse(JSON.stringify(reviewDocs))
  const relatedItems = JSON.parse(JSON.stringify(relatedDocs)) as ItemDto[]

  const collectionTitle =
    typeof item.collection === "object" && item.collection?.title
      ? item.collection.title
      : "Catalog"
  const collectionSlug =
    typeof item.collection === "object" && item.collection?.slug
      ? item.collection.slug
      : ""

  const hasDiscount = item.listPrice && item.listPrice > item.price
  const statusTag =
    item.state === "sold-out"
      ? "SOLD OUT"
      : item.isFresh
      ? "NEW ARRIVAL"
      : "IN STOCK"

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://virga.store"
  const productJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    description: item.summary || item.description,
    image: item.gallery?.map((g) => (g.src.startsWith("/") ? `${siteUrl}${g.src}` : g.src)),
    brand: { "@type": "Brand", name: "Virga" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: item.price,
      availability:
        item.state === "sold-out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      url: `${siteUrl}/shop/${item.slug}`,
    },
  }).replace(/</g, "\\u003c")

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: productJsonLd }}
      />
      <TopBar />
      <main className="flex-1">
        <div className="container-virga py-8 sm:py-12 space-y-14">
          <TrailNav
            items={[
              { label: "Shop", href: "/shop" },
              ...(collectionSlug
                ? [{ label: collectionTitle, href: `/collections/${collectionSlug}` }]
                : []),
              { label: item.title },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* Gallery */}
            <div className="lg:col-span-7">
              <ItemGallery gallery={item.gallery} title={item.title} />
            </div>

            {/* Details & Purchasing */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <span className="bg-foreground text-background text-[9px] font-medium uppercase tracking-[0.16em] px-2.5 py-1 inline-block">
                  {statusTag}
                </span>

                <h1 className="font-heading text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
                  {item.title}
                </h1>

                <div className="flex items-baseline space-x-3">
                  <span className="font-heading text-2xl sm:text-3xl font-normal text-foreground">
                    {formatPrice(item.price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(item.listPrice!)}
                    </span>
                  )}
                </div>

                {item.summary && (
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                    {item.summary}
                  </p>
                )}
              </div>

              <AddToBagClient item={item} />

              <div className="pt-6 border-t border-border/60 space-y-2.5">
                <h3 className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
                  Materials & Craft
                </h3>
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>

              <ItemQuestions details={item.details} />
            </div>
          </div>

          <ItemReviews
            itemId={item._id}
            ratingStats={item.ratingStats || { avg: 5, total: 1 }}
            initialReviews={reviews}
          />

          <PairsWellWith items={relatedItems} />
        </div>

        <NewsletterBand />
      </main>
      <SiteFooter />
    </div>
  )
}
