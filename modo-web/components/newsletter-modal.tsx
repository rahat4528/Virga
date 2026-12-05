"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { X, Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const MODAL_STORAGE_KEY = "virga_newsletter_dismissed"
export const OPEN_NEWSLETTER_MODAL_EVENT = "virga:open-newsletter"

export function NewsletterModal() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)

  const isAdminOrCheckout =
    pathname.startsWith("/studio") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")

  useEffect(() => {
    const openHandler = () => setIsOpen(true)
    window.addEventListener(OPEN_NEWSLETTER_MODAL_EVENT, openHandler)

    if (isAdminOrCheckout) {
      return () => window.removeEventListener(OPEN_NEWSLETTER_MODAL_EVENT, openHandler)
    }

    const alreadyDismissed = localStorage.getItem(MODAL_STORAGE_KEY)
    if (!alreadyDismissed) {
      const timer = setTimeout(() => {
        setIsOpen(true)
      }, 4500)
      return () => {
        clearTimeout(timer)
        window.removeEventListener(OPEN_NEWSLETTER_MODAL_EVENT, openHandler)
      }
    }

    return () => window.removeEventListener(OPEN_NEWSLETTER_MODAL_EVENT, openHandler)
  }, [isAdminOrCheckout])

  function closeModal() {
    setIsOpen(false)
    try {
      localStorage.setItem(MODAL_STORAGE_KEY, "1")
    } catch {
      // ignore
    }
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !email.includes("@")) return
    setIsSubmitting(true)
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "modal" }),
      })
      if (res.ok) {
        setIsSubscribed(true)
        setEmail("")
        localStorage.setItem(MODAL_STORAGE_KEY, "1")
      }
    } catch {
      // ignore
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="newsletter-modal-title"
    >
      <div className="relative w-full max-w-lg bg-background border border-border p-8 sm:p-12 shadow-2xl text-center space-y-6">
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close newsletter dialog"
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1.5 pt-1">
          <h2
            id="newsletter-modal-title"
            className="font-heading text-2xl sm:text-3xl font-normal text-foreground leading-snug"
          >
            Get 10% off your next order.
          </h2>
          <p className="font-heading text-xl sm:text-2xl font-normal text-foreground/85 leading-snug">
            Subscribe to our Newsletter
          </p>
        </div>

        {isSubscribed ? (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs text-foreground py-2.5 px-4 border border-border bg-muted/40">
              <Check className="h-3.5 w-3.5 text-secondary" />
              <span>
                Thank you. Apply code <strong className="font-mono">VIRGA10</strong> at checkout.
              </span>
            </div>
            <div>
              <Button
                type="button"
                onClick={closeModal}
                className="rounded-none h-10 px-7 text-[10px] font-semibold uppercase tracking-[0.18em] bg-foreground text-background"
              >
                Continue Browsing
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 pt-1">
            <Input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email here"
              disabled={isSubmitting}
              className="rounded-none h-11 bg-background border-border text-xs flex-1 px-4"
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-none h-11 px-7 text-[10px] font-semibold uppercase tracking-[0.18em] bg-foreground text-background hover:bg-foreground/90 shrink-0"
            >
              {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Subscribe"}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}

export default NewsletterModal
