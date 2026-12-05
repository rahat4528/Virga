import Link from "next/link"
import Image from "next/image"

interface CollectionSummary {
  _id: string
  title: string
  slug: string
  description?: string
  cover?: string
}

interface CollectionShowcaseProps {
  collections?: CollectionSummary[]
}

export function CollectionShowcase({ collections = [] }: CollectionShowcaseProps) {
  if (!collections || collections.length === 0) return null

  return (
    <section className="py-14 sm:py-20 bg-background">
      <div className="container-virga space-y-10">
        <div className="text-center">
          <h2 className="font-heading text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Collections
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {collections.slice(0, 4).map((col) => (
            <Link
              key={col._id}
              href={`/collections/${col.slug}`}
              className="group block space-y-3"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                {col.cover ? (
                  <Image
                    src={col.cover}
                    alt={col.title}
                    fill
                    sizes="(min-width: 1024px) 24vw, 50vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-103"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
                    {col.title}
                  </div>
                )}
              </div>

              <h3 className="text-xs sm:text-sm font-medium text-foreground group-hover:text-muted-foreground transition-colors">
                {col.title}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CollectionShowcase
