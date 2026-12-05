"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Search, ShoppingBag, User, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { BAG_UPDATED_EVENT, getStoredBag } from "@/lib/bag"

interface CollectionItem {
  _id: string
  title: string
  slug: string
  children?: Array<{ _id: string; title: string; slug: string }>
}

export function TopBar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [hoveredCollection, setHoveredCollection] = useState<string | null>(null)
  const [collections, setCollections] = useState<CollectionItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [bagCount, setBagCount] = useState(0)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    async function loadCollections() {
      try {
        const res = await fetch("/api/collections?includeChildren=true")
        if (res.ok) {
          const data = await res.json()
          if (data.ok && Array.isArray(data.items)) {
            setCollections(data.items)
          }
        }
      } catch (err) {
        console.error("Failed to load collections:", err)
      }
    }
    loadCollections()

    const syncBagCount = () => {
      const items = getStoredBag()
      setBagCount(items.reduce((sum, item) => sum + (item.qty || 1), 0))
    }
    syncBagCount()

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setIsSearchOpen(true)
        setTimeout(() => searchInputRef.current?.focus(), 20)
      }
    }

    window.addEventListener(BAG_UPDATED_EVENT, syncBagCount)
    window.addEventListener("storage", syncBagCount)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener(BAG_UPDATED_EVENT, syncBagCount)
      window.removeEventListener("storage", syncBagCount)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      setIsSearchOpen(false)
      setIsMobileMenuOpen(false)
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const isNavActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-md border-b border-border/70 transition-colors">
      <div className="container-virga">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-4">
          {/* Left: Clean Serif Brand Mark */}
          <Link href="/" className="font-heading text-xl sm:text-2xl font-medium tracking-tight text-foreground hover:opacity-80 transition-opacity">
            Virga
          </Link>

          {/* Center: Minimal Gallery Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7">
            <Link
              href="/shop"
              className={`text-xs tracking-wide transition-colors py-1 hover:text-foreground ${
                isNavActive("/shop") && !isNavActive("/collections")
                  ? "text-foreground font-semibold underline underline-offset-4"
                  : "text-muted-foreground"
              }`}
            >
              Shop
            </Link>

            {collections.slice(0, 3).map((col) => (
              <div
                key={col._id}
                className="relative"
                onMouseEnter={() => setHoveredCollection(col._id)}
                onMouseLeave={() => setHoveredCollection(null)}
              >
                <Link
                  href={`/collections/${col.slug}`}
                  className={`text-xs tracking-wide transition-colors py-1 hover:text-foreground ${
                    isNavActive(`/collections/${col.slug}`)
                      ? "text-foreground font-semibold underline underline-offset-4"
                      : "text-muted-foreground"
                  }`}
                >
                  {col.title}
                </Link>

                {col.children && col.children.length > 0 && hoveredCollection === col._id && (
                  <div className="absolute top-full left-0 pt-2 w-56 z-50 animate-in fade-in-50 duration-150">
                    <div className="p-4 bg-popover border border-border shadow-lg space-y-2">
                      <Link
                        href={`/collections/${col.slug}`}
                        className="block pb-2 mb-1 border-b border-border/60 text-[10px] font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground"
                      >
                        All {col.title} →
                      </Link>
                      <div className="space-y-1">
                        {col.children.map((child) => (
                          <Link
                            key={child._id}
                            href={`/collections/${child.slug}`}
                            className="block px-2 py-1 text-xs text-foreground/85 hover:text-foreground hover:bg-muted transition-colors"
                          >
                            {child.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <Link
              href="/journal"
              className={`text-xs tracking-wide transition-colors py-1 hover:text-foreground ${
                isNavActive("/journal")
                  ? "text-foreground font-semibold underline underline-offset-4"
                  : "text-muted-foreground"
              }`}
            >
              Journal
            </Link>
            <Link
              href="/lookbook"
              className={`text-xs tracking-wide transition-colors py-1 hover:text-foreground ${
                isNavActive("/lookbook")
                  ? "text-foreground font-semibold underline underline-offset-4"
                  : "text-muted-foreground"
              }`}
            >
              Lookbook
            </Link>
            <Link
              href="/story"
              className={`text-xs tracking-wide transition-colors py-1 hover:text-foreground ${
                isNavActive("/story")
                  ? "text-foreground font-semibold underline underline-offset-4"
                  : "text-muted-foreground"
              }`}
            >
              Story
            </Link>
          </nav>

          {/* Right: Clean Text/Icon Actions */}
          <div className="flex items-center space-x-3 sm:space-x-5">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen(!isSearchOpen)
                setTimeout(() => searchInputRef.current?.focus(), 30)
              }}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5"
              aria-label="Search"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <Link
              href="/me"
              aria-label="Client Account"
              className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Account</span>
            </Link>

            <Link
              href="/bag"
              aria-label="Shopping Bag"
              className="text-xs text-foreground hover:opacity-75 transition-opacity inline-flex items-center gap-1.5 font-medium"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Bag ({bagCount})</span>
            </Link>

            {/* Mobile Menu Hamburger */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden rounded-none h-9 w-9 text-foreground"
                  aria-label="Open Navigation Menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[360px] p-6 flex flex-col justify-between rounded-none">
                <div className="space-y-6">
                  <div className="pb-3 border-b border-border/60">
                    <Link
                      href="/"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="font-heading text-2xl font-medium tracking-tight text-foreground"
                    >
                      Virga
                    </Link>
                  </div>

                  <form onSubmit={handleSearchSubmit} className="w-full">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search collection, fabric…"
                        className="pl-8.5 rounded-none bg-background text-xs h-10"
                      />
                    </div>
                  </form>

                  <div className="space-y-1.5">
                    <p className="editorial-caps text-muted-foreground pb-1">Catalog</p>
                    <Link
                      href="/shop"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-1.5 text-sm font-medium text-foreground"
                    >
                      Shop All
                    </Link>
                    {collections.map((c) => (
                      <Link
                        key={c._id}
                        href={`/collections/${c.slug}`}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block py-1 text-sm text-muted-foreground hover:text-foreground"
                      >
                        {c.title}
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-1.5 pt-4 border-t border-border/60">
                    <p className="editorial-caps text-muted-foreground pb-1">Editorial</p>
                    <Link href="/journal" onClick={() => setIsMobileMenuOpen(false)} className="block py-1 text-sm text-muted-foreground hover:text-foreground">
                      Journal
                    </Link>
                    <Link href="/lookbook" onClick={() => setIsMobileMenuOpen(false)} className="block py-1 text-sm text-muted-foreground hover:text-foreground">
                      Lookbook
                    </Link>
                    <Link href="/story" onClick={() => setIsMobileMenuOpen(false)} className="block py-1 text-sm text-muted-foreground hover:text-foreground">
                      Our Story
                    </Link>
                  </div>
                </div>

                <div className="pt-6 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground">
                  <Link href="/studio" onClick={() => setIsMobileMenuOpen(false)} className="text-foreground underline underline-offset-4">
                    Virga Studio
                  </Link>
                  <span>© {new Date().getFullYear()} Virga</span>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Expandable Minimal Search Bar (⌘K) */}
        {isSearchOpen && (
          <div className="py-3 border-t border-border/60 animate-in slide-in-from-top-1 duration-150">
            <form onSubmit={handleSearchSubmit} className="relative max-w-xl mx-auto">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search garments, linen, wool, ceramics… (Enter to search)"
                className="pl-9 pr-9 rounded-none bg-background text-xs h-10 border-border"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Close search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </header>
  )
}

export default TopBar
