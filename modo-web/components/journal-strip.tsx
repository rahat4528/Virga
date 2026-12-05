import Link from "next/link"
import Image from "next/image"

export interface JournalStripItem {
  _id: string
  title: string
  slug: string
  excerpt: string
  coverImage?: string
  labels?: string[]
  readingMinutes?: number
}

export function JournalStrip({ entries = [] }: { entries?: JournalStripItem[] }) {
  if (!entries || entries.length === 0) return null

  return (
    <section className="py-14 sm:py-20 bg-background">
      <div className="container-virga space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {entries.slice(0, 2).map((entry) => (
            <Link key={entry._id} href={`/journal/${entry.slug}`} className="group block space-y-3">
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                <Image
                  src={entry.coverImage || "/elegant-fashion-atelier.jpg"}
                  alt={entry.title}
                  fill
                  sizes="(min-width: 768px) 48vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-103"
                />
                <span className="absolute bottom-3 right-3 bg-background/95 text-foreground text-[10px] font-medium px-3 py-1">
                  {entry.labels?.[0] || "Atelier Note"}
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-normal text-foreground group-hover:text-muted-foreground transition-colors leading-snug">
                {entry.title}
              </h3>
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {entry.excerpt}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default JournalStrip
