"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Heart, Check, Minus, Plus } from "lucide-react"
import { toast } from "sonner"
import type { ItemDto } from "@/types/item"
import { addToStoredBag, getStoredWishlist, toggleStoredWishlist } from "@/lib/bag"

interface AddToBagClientProps {
  item: ItemDto
}

export function AddToBagClient({ item }: AddToBagClientProps) {
  const options = item.options || []
  const [selectedOptionSku, setSelectedOptionSku] = useState(options[0]?.sku || "")
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAdded, setIsAdded] = useState(false)

  const selectedOption = options.find((o) => o.sku === selectedOptionSku)
  const maxStock = selectedOption ? selectedOption.stock : item.stock
  const isSoldOut = item.state === "sold-out" || maxStock <= 0

  const cover =
    item.gallery?.find((g) => g.isCover)?.src ||
    item.gallery?.[0]?.src ||
    "/placeholder.jpg"

  useEffect(() => {
    const localSaved = getStoredWishlist().some((w) => w.itemId === item._id)
    setIsWishlisted(localSaved)

    fetch("/api/me/wishlist")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.items)) {
          const inDb = data.items.some((w: { _id: string }) => w._id === item._id)
          if (inDb) setIsWishlisted(true)
        }
      })
      .catch(() => {})
  }, [item._id])

  function handleAddToBag() {
    if (isSoldOut) return

    addToStoredBag({
      id: `${item._id}-${selectedOptionSku || "std"}`,
      itemId: item._id,
      title: item.title,
      slug: item.slug,
      price: selectedOption?.price || item.price,
      image: cover,
      qty: quantity,
      optionLabel: selectedOption?.label || undefined,
      optionSku: selectedOptionSku || undefined,
    })

    setIsAdded(true)
    toast.success(`Added ${quantity} × ${item.title} to your bag`)
    setTimeout(() => setIsAdded(false), 2000)
  }

  async function toggleWishlist() {
    const collectionTitle =
      typeof item.collection === "object" && item.collection?.title ? item.collection.title : undefined

    const { saved } = toggleStoredWishlist({
      itemId: item._id,
      title: item.title,
      slug: item.slug,
      price: item.price,
      listPrice: item.listPrice,
      image: cover,
      collectionTitle,
    })
    setIsWishlisted(saved)

    try {
      await fetch(
        saved ? "/api/me/wishlist" : `/api/me/wishlist?itemId=${encodeURIComponent(item._id)}`,
        {
          method: saved ? "POST" : "DELETE",
          ...(saved
            ? {
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ itemId: item._id }),
              }
            : {}),
        }
      )
    } catch {
      // Guest fallback already persisted locally
    }

    toast(saved ? "Saved to your wishlist" : "Removed from saved pieces")
  }

  return (
    <div className="space-y-6 pt-2">
      {/* Options Selector */}
      {options.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-[11px] text-muted-foreground">
            <span className="uppercase tracking-[0.14em] font-medium">Option / Size</span>
            <span>{selectedOption ? `${selectedOption.stock} available` : ""}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {options.map((opt) => {
              const isSelected = selectedOptionSku === opt.sku
              const outOfStock = opt.stock <= 0

              return (
                <button
                  key={opt.sku}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => {
                    setSelectedOptionSku(opt.sku)
                    setQuantity(1)
                  }}
                  className={`h-10 px-4 text-xs font-medium border transition-colors ${
                    isSelected
                      ? "border-foreground bg-foreground text-background"
                      : outOfStock
                      ? "border-border/40 text-muted-foreground/40 line-through bg-muted/40 cursor-not-allowed"
                      : "border-border hover:border-foreground text-foreground bg-background"
                  }`}
                >
                  {opt.label || opt.size || opt.sku}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Quantity Selector matching Product Screen */}
      <div className="space-y-2">
        <label className="block text-[11px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
          Quantity
        </label>
        <div className="flex items-center border border-border bg-background h-11 w-full justify-between px-4">
          <button
            type="button"
            disabled={isSoldOut || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs font-mono font-medium text-foreground">{quantity}</span>
          <button
            type="button"
            disabled={isSoldOut || quantity >= Math.max(1, maxStock)}
            onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
            className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Primary Sharp Ink CTA + Wishlist */}
      <div className="flex gap-2.5 pt-1">
        <Button
          onClick={handleAddToBag}
          disabled={isSoldOut}
          className="flex-1 rounded-none h-12 text-[10px] font-semibold uppercase tracking-[0.18em] bg-foreground text-background hover:bg-foreground/90"
        >
          {isAdded ? (
            <>
              <Check className="mr-2 h-3.5 w-3.5" />
              Added to Bag
            </>
          ) : isSoldOut ? (
            "Sold Out"
          ) : (
            "Add to Bag"
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={toggleWishlist}
          className="h-12 w-12 rounded-none border-border hover:border-foreground"
          aria-label="Wishlist"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-foreground text-foreground" : "text-foreground"}`} />
        </Button>
      </div>
    </div>
  )
}
