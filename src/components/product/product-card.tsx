"use client"

import Link from "next/link"
import { useState } from "react"
import { Heart, ShoppingBag, ArrowUpRight } from "lucide-react"
import { useCart } from "@/components/cart/cart-context"

type ProductCardProps = {
  id: string
  name: string
  slug: string
  price: number
  salePrice?: number | null
  image: string
  hoverImage?: string
  category: string
  stock: number
  colors?: string[]
  gender?: string | null
}

export function ProductCard({ id, name, slug, price, salePrice, image, hoverImage, category, stock, colors = [], gender }: ProductCardProps) {
  const { addItem } = useCart()
  const [liked, setLiked] = useState(false)
  const [added, setAdded] = useState(false)
  const [wishlistBusy, setWishlistBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [imageFailed, setImageFailed] = useState(false)
  const isOnSale = typeof salePrice === "number" && salePrice < price
  const displayPrice = isOnSale ? salePrice : price
  const discount = isOnSale ? Math.round(((price - salePrice) / price) * 100) : 0
  const colorHex = (value: string) => {
    const color = value.trim().toLowerCase().replace(/[_-]+/g, " ")
    const palette: Record<string, string> = {
      black: "#171717", white: "#ffffff", ivory: "#f3ead8", cream: "#f2eadb",
      "off white": "#f4f0e8", beige: "#D8C6A5", tan: "#BCA27B", brown: "#79533b",
      chocolate: "#4b2e23", grey: "#888888", gray: "#888888", charcoal: "#343434",
      silver: "#c0c0c0", gold: "#D8C6A5", champagne: "#D8C6A5", red: "#b32632",
      maroon: "#702632", burgundy: "#70263d", pink: "#e7a6b4", blush: "#e9b8b5",
      rose: "#d88b91", peach: "#efb89b", orange: "#dc7937", yellow: "#e7c64b",
      mustard: "#c49a24", green: "#477454", olive: "#74733d", mint: "#a9cdbb",
      blue: "#376caa", navy: "#202f50", "navy blue": "#202f50", sky: "#83b8d8",
      teal: "#287f7c", purple: "#75518e", lavender: "#b8a5d5",
    }
    if (palette[color]) return palette[color]
    const match = Object.entries(palette).find(([name]) => color.includes(name))
    return match?.[1] || "#b8b1a7"
  }

  const handleAddToCart = () => {
    if (stock === 0) return
    addItem({ id, productId: id, name, price: displayPrice, image, slug })
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <article className="noore-product-card group">
      <div className="relative overflow-hidden bg-[#F1EDE5] aspect-[3/4]">
        <Link href={`/product/${slug}`} data-noore-gender={gender || ""} className="block h-full" aria-label={`View ${name}`}>
          <img loading="lazy" decoding="async" src={imageFailed ? "/placeholder.jpg" : image || "/placeholder.jpg"} alt={`${name} — ${category}`} onError={() => setImageFailed(true)} sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw" className="h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.035]" />
          {hoverImage && (
            <img loading="lazy" decoding="async" src={hoverImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          )}
        </Link>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {isOnSale && <span className="bg-[#D8C6A5] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#242424]">Sale · {discount}%</span>}
          {stock === 0 && <span className="bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-charcoal">Sold out</span>}
          {stock > 0 && stock < 5 && <span className="bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-charcoal">Only {stock} left</span>}
        </div>

        <button
          type="button"
          disabled={wishlistBusy}
          onClick={async () => {
            setWishlistBusy(true)
            try {
              const response = await fetch("/api/wishlist", { method: liked ? "DELETE" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: id }) })
              if (response.status === 401) setNotice("Sign in to save favourites")
              else if (response.ok) setLiked(value => !value)
            } catch {}
            setWishlistBusy(false)
            window.setTimeout(() => setNotice(""), 1800)
          }}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-[#D8C6A5]/60 bg-[#242424]/90 text-[#242424] backdrop-blur transition hover:bg-[#D8C6A5] hover:text-[#242424] disabled:opacity-60"
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
        </button>
        {notice && <span className="absolute right-3 top-14 bg-charcoal px-3 py-2 text-[9px] font-semibold uppercase tracking-wider text-white">{notice}</span>}

        <div className="absolute inset-x-2 bottom-2 translate-y-0 opacity-100 transition-all duration-300 sm:inset-x-3 sm:bottom-3 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <button type="button" onClick={handleAddToCart} disabled={stock === 0} className="flex min-h-10 w-full items-center justify-center gap-1.5 bg-[#D8C6A5] px-2 py-2.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#242424] transition hover:bg-[#C8B38E] sm:gap-2 sm:px-4 sm:py-3 sm:text-[10px] sm:tracking-[0.2em] disabled:cursor-not-allowed disabled:bg-white/90 disabled:text-secondary">
            <ShoppingBag className="h-3.5 w-3.5" />
            {stock === 0 ? "Unavailable" : added ? "Added to bag" : "Quick add"}
          </button>
        </div>
      </div>

      <div className="pt-3 sm:pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[8px] uppercase tracking-[0.16em] text-secondary sm:text-[9px] sm:tracking-[0.2em]">{category}</p>
            <Link href={`/product/${slug}`} data-noore-gender={gender || ""} className="mt-1 block">
              <h3 className="line-clamp-2 text-xs font-medium leading-5 tracking-wide text-charcoal transition sm:text-sm group-hover:text-[#9B8056] group-hover:underline group-hover:underline-offset-4">{name}</h3>
            </Link>
          </div>
          <Link href={`/product/${slug}`} data-noore-gender={gender || ""} aria-label={`Open ${name}`} className="mt-1 shrink-0 opacity-40 transition group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 sm:mt-2">
          <span className="text-xs font-semibold text-[#242424] sm:text-sm">PKR {displayPrice.toLocaleString()}</span>
          {isOnSale && <span className="text-xs text-secondary line-through">PKR {price.toLocaleString()}</span>}
        </div>

        {colors.length > 0 && (
          <div className="mt-3 flex items-center gap-1.5" aria-label={`${colors.length} available colors`}>
            {colors.slice(0, 5).map((color) => <span key={color} title={color} aria-label={color} className="h-3.5 w-3.5 rounded-full border border-black/15 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)]" style={{ backgroundColor: colorHex(color) }} />)}
            {colors.length > 5 && <span className="ml-1 text-[9px] text-secondary">+{colors.length - 5}</span>}
          </div>
        )}
      </div>
    </article>
  )
}
