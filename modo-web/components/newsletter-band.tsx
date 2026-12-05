"use client"

import { useState } from "react"
import { Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function NewsletterBand() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !email.includes("@")) return
    setIsSubmitting(true)
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "inline-band" }),
      })
      if (res.ok) {
        setIsSubscribed(true)
        setEmail("")
      }
    } catch {
      // ignore
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="py-16 sm:py-20 border-t border-border bg-background">
      <div className="container-virga max-w-xl mx-auto text-center space-y-5">
        <div className="space-y-1">
          <p className="font-heading text-2xl sm:text-[1.75rem] font-normal text-foreground leading-snug">
            Get 10% off your next order.
          </p>
          <p className="font-heading text-xl sm:text-2xl font-normal text-foreground/85 leading-snug">
            Subscribe to our Newsletter
          </p>
        </div>

        {isSubscribed ? (
          <div className="inline-flex items-center gap-2 text-xs text-foreground py-2.5 px-4 border border-border bg-muted/40">
            <Check className="h-3.5 w-3.5 text-secondary" />
            <span>
              Subscribed. Use code <strong className="font-mono">VIRGA10</strong> at checkout.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-1">
            <Input
              type="email"
              required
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
    </section>
  )
}

export default NewsletterBand
