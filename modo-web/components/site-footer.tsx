"use client"

import Link from "next/link"
import { OPEN_NEWSLETTER_MODAL_EVENT } from "@/components/newsletter-modal"

const footerNav = [
  {
    title: "Catalog",
    links: [
      { name: "Shop All", href: "/shop" },
      { name: "Apparel", href: "/collections/apparel" },
      { name: "Knitwear", href: "/collections/knitwear" },
      { name: "Footwear", href: "/collections/footwear" },
      { name: "Living & Objects", href: "/collections/living-and-objects" },
    ],
  },
  {
    title: "Client Care",
    links: [
      { name: "Atelier Appointments", href: "/reach-us" },
      { name: "Care & FAQ", href: "/help" },
      { name: "Fit & Size Guide", href: "/fit-guide" },
      { name: "Privacy Policy", href: "/privacy-notice" },
      { name: "Terms of Use", href: "/terms-of-use" },
    ],
  },
  {
    title: "Atelier",
    links: [
      { name: "Our Story", href: "/story" },
      { name: "Journal", href: "/journal" },
      { name: "Lookbook", href: "/lookbook" },
      { name: "Client Portal", href: "/me" },
      { name: "Virga Studio", href: "/studio" },
    ],
  },
]

export function SiteFooter() {
  function openNewsletterModal() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(OPEN_NEWSLETTER_MODAL_EVENT))
    }
  }

  return (
    <footer className="border-t border-border bg-background mt-auto text-foreground">
      <div className="container-virga py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          {/* Left: Brand Wordmark */}
          <div className="md:col-span-3 space-y-2">
            <Link href="/" className="font-heading text-xl font-medium tracking-tight text-foreground inline-block">
              Virga
            </Link>
            <p className="text-[11px] text-muted-foreground leading-relaxed max-w-[200px]">
              Considered Fashion & Living
            </p>
          </div>

          {/* Center: 3 Clean Link Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {footerNav.map((col) => (
              <div key={col.title} className="space-y-3">
                <h4 className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
                  {col.title}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="text-xs text-foreground/80 hover:text-foreground transition-colors"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Right: Currency & Newsletter Modal Trigger */}
          <div className="md:col-span-2 flex flex-col items-start md:items-end gap-3">
            <span className="border border-border px-3 py-1.5 text-[11px] font-mono text-foreground">
              USD $
            </span>
            <button
              type="button"
              onClick={openNewsletterModal}
              className="text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
            >
              Get 10% Off
            </button>
          </div>
        </div>

        <div className="pt-10 mt-10 border-t border-border/60 flex flex-col sm:flex-row justify-between items-center text-[11px] text-muted-foreground gap-3">
          <span>© {new Date().getFullYear()} Virga. All rights reserved.</span>
          <span>45 Mercer Street, New York · 14 Rue Saint-Honoré, Paris</span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
