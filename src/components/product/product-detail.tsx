"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ChevronDown, ChevronLeft, ChevronRight, Heart, Minus, Plus, Ruler,
  Share2, ShoppingBag, Truck, RotateCcw, ShieldCheck, X, ZoomIn,
  Check, Sparkles,
} from "lucide-react"
import { useCart } from "@/components/cart/cart-context"
import { ProductCard } from "./product-card"
import { RecommendationShelf } from "./recommendation-shelf"
import { ReviewsSection } from "./reviews-section"

type Variant = { id: string; color: string; size: string; sku: string; price: number | null; stock: number; images: string[] }
type Review = { id: string; rating: number; comment: string | null; verified: boolean; createdAt: string; author?: string }
type Product = {
  id: string; name: string; slug: string; description: string | null; price: number; salePrice: number | null
  images: string[]; category: string; subcategory: string | null; collection: string | null; gender: string | null
  type: string | null; fabric: string | null; pieces: number | null; stock: number; lowStock?: number; sku: string; tags: string[]
  variants: Variant[]; reviews: Review[]
}
type Props = { product: Product; relatedProducts: any[] }

const money = (value: number) => `PKR ${value.toLocaleString()}`

const colorSwatches: Record<string, string> = {
  black: "#171717", white: "#FFFFFF", ivory: "#F5F0E5", cream: "#F2E8D5",
  beige: "#D8C3A5", brown: "#795548", chocolate: "#4E342E", navy: "#172554",
  blue: "#2563EB", sky: "#7DD3FC", red: "#B91C1C", maroon: "#7F1D1D",
  green: "#166534", sage: "#A3B18A", "sage green": "#A3B18A", olive: "#68734B",
  pink: "#E9A8B5", blush: "#E8B4B8", rose: "#BE7185", purple: "#7E22CE",
  lavender: "#C4B5FD", grey: "#9CA3AF", gray: "#9CA3AF", charcoal: "#374151",
  mustard: "#C49A24", yellow: "#EAB308", gold: "#C6A15B", teal: "#0F766E",
}

const getColorSwatch = (color: string) => colorSwatches[color.trim().toLowerCase()] || "#D6D3D1"

export function ProductDetail({ product, relatedProducts }: Props) {
  const { addItem } = useCart()
  const [selectedImage, setSelectedImage] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})
  const [loadedGalleryImage, setLoadedGalleryImage] = useState("")
  const [quantity, setQuantity] = useState(1)
  const variantColorNames = new Set(product.variants.map(v => v.color.trim().toLowerCase()))
  const validSizeVariants = product.variants.filter(v => !variantColorNames.has(v.size.trim().toLowerCase()))
  const initialVariant = validSizeVariants.find(v => v.stock > 0) || validSizeVariants[0] || product.variants.find(v => v.stock > 0) || product.variants[0]
  const [selectedColor, setSelectedColor] = useState(initialVariant?.color || "")
  const [selectedSize, setSelectedSize] = useState(initialVariant && !variantColorNames.has(initialVariant.size.trim().toLowerCase()) ? initialVariant.size : "")
  const [zoomOpen, setZoomOpen] = useState(false)
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [wishlist, setWishlist] = useState(false)
  const [wishlistBusy, setWishlistBusy] = useState(false)
  const [openInfo, setOpenInfo] = useState<string | null>("details")
  const [notice, setNotice] = useState("")
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([])

  const colors = useMemo(() => Array.from(new Set(product.variants.map(v => v.color))), [product.variants])
  const sizes = useMemo(() => Array.from(new Set(product.variants.map(v => v.size).filter(size => !product.variants.some(v => v.color.trim().toLowerCase() === size.trim().toLowerCase())))), [product.variants])
  const selectedVariant = product.variants.length
    ? product.variants.find(v => v.color === selectedColor && v.size === selectedSize) || null
    : null
  const availableColors = new Set(product.variants.filter(v => v.stock > 0).map(v => v.color))
  const availableSizes = new Set(product.variants.filter(v => v.color === selectedColor && v.stock > 0 && sizes.includes(v.size)).map(v => v.size))
  const currentPrice = selectedVariant?.price ?? product.salePrice ?? product.price
  const originalPrice = selectedVariant?.price && selectedVariant.price < product.price ? product.price : product.price
  const isOnSale = (selectedVariant?.price != null && selectedVariant.price < product.price) || (!selectedVariant?.price && !!product.salePrice && product.salePrice < product.price)
  const saleBase = selectedVariant?.price != null ? product.price : product.salePrice
  const discount = isOnSale && saleBase ? Math.round(((product.price - (selectedVariant?.price ?? product.salePrice!)) / product.price) * 100) : 0
  const inStock = selectedVariant ? selectedVariant.stock > 0 : product.stock > 0
  const availableStock = selectedVariant?.stock ?? product.stock
  // Images uploaded to any size variant are shared across every size of the selected color.
  const colorImages = selectedColor
    ? product.variants.filter(v => v.color === selectedColor).flatMap(v => v.images)
    : []
  const images = colorImages.length ? Array.from(new Set(colorImages)) : product.images
  const reviewCount = product.reviews.length
  const averageRating = reviewCount ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : 0
  const displayImages = images.length ? images : ["/placeholder.jpg"]
  const activeImageKey = `${selectedColor}:${displayImages[selectedImage] || ""}`
  const imageSource = (src: string) => failedImages[src] ? "/placeholder.jpg" : src
  const markImageFailed = (src: string) => setFailedImages(current => ({ ...current, [src]: true }))

  useEffect(() => {
    setSelectedImage(0)
    setQuantity(1)
  }, [selectedVariant?.id])

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("noore_recently_viewed") || "[]")
      const previous = Array.isArray(stored) ? stored.filter((item: any) => item?.id && item.id !== product.id) : []
      setRecentlyViewed(previous.slice(0, 4))
      const current = { id: product.id, name: product.name, slug: product.slug, price: product.price, salePrice: product.salePrice, image: product.images[0] || "/placeholder.jpg", hoverImage: product.images[1], category: product.category, stock: product.stock }
      localStorage.setItem("noore_recently_viewed", JSON.stringify([current, ...previous].slice(0, 8)))
    } catch {}
  }, [product.id, product.name, product.slug, product.price, product.salePrice, product.images, product.category, product.stock])

  useEffect(() => {
    let cancelled = false
    fetch("/api/wishlist", { cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!cancelled) setWishlist(Boolean(data?.items?.some((item: any) => item.productId === product.id)))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [product.id])

  const flash = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(""), 2200)
  }

  const chooseColor = (color: string) => {
    if (!availableColors.has(color)) return
    const matchingSize = product.variants.find(v => v.color === color && v.size === selectedSize && v.stock > 0 && sizes.includes(v.size))
    const firstAvailable = product.variants.find(v => v.color === color && v.stock > 0 && sizes.includes(v.size))
    setSelectedColor(color)
    setSelectedImage(0)
    if (!matchingSize && firstAvailable) setSelectedSize(firstAvailable.size)
  }

  const chooseSize = (size: string) => {
    if (!availableSizes.has(size)) return
    setSelectedSize(size)
  }

  const handleAddToCart = () => {
    if (!inStock) return
    addItem({
      id: selectedVariant?.id || product.id,
      productId: product.id,
      variantId: selectedVariant?.id,
      name: product.name,
      price: currentPrice,
      image: displayImages[0],
      slug: product.slug,
      quantity,
      variantLabel: selectedVariant ? `${selectedVariant.color} / ${selectedVariant.size}` : undefined,
    })
    flash("Added to your bag")
  }

  const toggleWishlist = async () => {
    setWishlistBusy(true)
    try {
      const response = await fetch("/api/wishlist", {
        method: wishlist ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      })
      if (response.status === 401) flash("Please sign in to save items to your wishlist")
      else if (response.ok) {
        setWishlist(value => !value)
        flash(wishlist ? "Removed from wishlist" : "Saved to wishlist")
      } else {
        const data = await response.json().catch(() => null)
        if (data?.error === "Product already in wishlist") setWishlist(true)
      }
    } catch {}
    setWishlistBusy(false)
  }

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: product.name, url })
      else { await navigator.clipboard.writeText(url); flash("Product link copied") }
    } catch {}
  }

  const changeImage = (direction: number) => {
    if (!displayImages.length) return
    setSelectedImage(i => (i + direction + displayImages.length) % displayImages.length)
  }

  const handleGalleryTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return
    const distance = event.changedTouches[0].clientX - touchStartX
    if (Math.abs(distance) > 45) changeImage(distance < 0 ? 1 : -1)
    setTouchStartX(null)
  }

  return (
    <div className="noore-product-detail pb-24 md:pb-16">
      {notice && (
        <div className="noore-product-toast fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-[#242424] px-5 py-3 text-xs font-medium tracking-wide text-white shadow-2xl md:bottom-6">
          <Check className="mr-2 inline-block h-4 w-4 text-[#D8C6A5]" />{notice}
        </div>
      )}

      <div className="mb-8 flex items-center gap-2 overflow-hidden border-b border-[#e8e1d6] pb-4 text-[9px] uppercase tracking-[0.2em] text-secondary sm:mb-10">
        <span className="shrink-0">Home</span><span>/</span><span className="shrink-0">{product.category}</span><span>/</span><span className="truncate text-charcoal">{product.name}</span>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)] lg:gap-12 xl:gap-16">
        <section aria-label="Product images">
          <div className={`grid gap-3 ${displayImages.length > 1 ? "sm:grid-cols-[76px_minmax(0,1fr)] lg:grid-cols-[84px_minmax(0,1fr)]" : "grid-cols-1"}`}>
            <div className={`order-2 flex gap-2 overflow-x-auto pb-1 sm:order-1 sm:flex-col sm:overflow-visible sm:pb-0 ${displayImages.length > 1 ? "" : "hidden"}`}>
              {displayImages.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`relative h-20 w-16 shrink-0 overflow-hidden bg-[#F8F6F1] transition sm:h-24 sm:w-full ${selectedImage === i ? "ring-1 ring-[#242424] ring-offset-2" : "opacity-70 hover:opacity-100"}`}
                  aria-label={`View image ${i + 1}`}
                  aria-current={selectedImage === i}
                >
                  <img src={imageSource(img)} alt={`${product.name} image ${i + 1}`} loading="lazy" decoding="async" onError={() => markImageFailed(img)} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>

            <div className="group relative min-w-0 overflow-hidden border border-[#e7e0d5] bg-[#f8f6f1] shadow-[0_12px_36px_rgba(35,29,22,0.06)]">
              <div className="relative aspect-[4/5] w-full touch-pan-y bg-[#f1eee8] sm:aspect-[4/5]" onTouchStart={event => setTouchStartX(event.touches[0].clientX)} onTouchEnd={handleGalleryTouchEnd} onTouchCancel={() => setTouchStartX(null)}>
                <img
                  key={activeImageKey}
                  src={imageSource(displayImages[selectedImage])}
                  alt={`${product.name} — product view ${selectedImage + 1}`}
                  fetchPriority="high"
                  decoding="async"
                  onLoad={() => setLoadedGalleryImage(activeImageKey)}
                  onError={() => markImageFailed(displayImages[selectedImage])}
                  className="absolute inset-0 h-full w-full object-contain p-0 sm:p-1"
                />
                {isOnSale && <span className="absolute left-4 top-4 bg-[#242424] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">Sale · {discount}%</span>}
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <span className="bg-white/85 px-3 py-2 text-[9px] uppercase tracking-[0.18em] backdrop-blur">{selectedImage + 1} / {displayImages.length}</span>
                  <button type="button" onClick={() => setZoomOpen(true)} className="flex items-center gap-2 bg-white/90 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm backdrop-blur hover:bg-white" aria-label="Zoom image"><ZoomIn className="h-3.5 w-3.5" /> Zoom</button>
                </div>
                {displayImages.length > 1 && <>
                  <button type="button" onClick={() => changeImage(-1)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D8C6A5] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100" aria-label="Previous image"><ChevronLeft className="h-5 w-5" /></button>
                  <button type="button" onClick={() => changeImage(1)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D8C6A5] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100" aria-label="Next image"><ChevronRight className="h-5 w-5" /></button>
                </>}
              </div>
            </div>
          </div>
        </section>

        <section className="noore-product-summary min-w-0 lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="mb-2 text-[10px] uppercase tracking-[0.24em] text-secondary">{product.collection || product.category}</p>
              <h1 className="font-editorial text-[2rem] leading-[1.08] text-[#242424] sm:text-4xl lg:text-[2.65rem]">{product.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.12em] text-secondary">
                <span>SKU {selectedVariant?.sku || product.sku}</span>
                <a href="#reviews" className="inline-flex items-center gap-1 text-charcoal underline decoration-[#D8C6A5] underline-offset-4 transition hover:text-[#242424]" aria-label="Read customer reviews">{reviewCount > 0 ? <>★ {averageRating.toFixed(1)} <span className="text-secondary">({reviewCount} reviews)</span></> : "Be the first to review"}</a>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={share} className="grid h-10 w-10 place-items-center rounded-full border border-border transition hover:border-[#242424] hover:bg-[#F1EDE5]" aria-label="Share product"><Share2 className="h-4 w-4" /></button>
              <button type="button" disabled={wishlistBusy} onClick={toggleWishlist} className={`grid h-10 w-10 place-items-center rounded-full border transition ${wishlist ? "border-[#D8C6A5] bg-[#D8C6A5] text-[#242424]" : "border-border hover:border-[#242424] hover:bg-[#F1EDE5]"}`} aria-label={wishlist ? "Remove from wishlist" : "Add to wishlist"}><Heart className={`h-4 w-4 ${wishlist ? "fill-current" : ""}`} /></button>
            </div>
          </div>

          <div className="mt-5 border-y border-[#e8e1d6] py-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold tracking-tight text-[#242424]">{money(currentPrice)}</span>
              {isOnSale && <span className="text-sm text-[#71695f] line-through">{money(originalPrice)}</span>}
              {isOnSale && <span className="bg-[#242424] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F8F6F1]">Save {discount}%</span>}
            </div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-[#71695f]">Prices include applicable taxes</p>
          </div>

          {product.description ? <div className="mt-4 max-w-xl"><p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#71695f]">The NOORÉ edit</p><p className="max-w-xl whitespace-pre-line text-[14px] leading-7 text-[#403b35]">{product.description}</p></div> : <div className="mt-4 max-w-xl"><p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#71695f]">Product details</p><p className="mt-2 text-sm leading-7 text-[#403b35]">Explore the product specifications below for available details about this piece.</p></div>}


            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-medium tracking-tight">{money(currentPrice)}</span>
              {isOnSale && <span className="text-sm text-secondary line-through">{money(originalPrice)}</span>}
              {isOnSale && <span className="bg-[#242424] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F8F6F1]">Save {discount}%</span>}
            </div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-secondary">Prices include applicable taxes</p>
          </div>

          {product.variants.length > 0 && <div className="mt-6 space-y-6">
            <div>
              <div className="mb-3 flex items-center justify-between"><label className="text-xs font-semibold uppercase tracking-[0.16em]">Color <span className="font-normal normal-case tracking-normal text-secondary">— {selectedColor}</span></label></div>
              <div className="flex flex-wrap gap-2">{colors.map(color => { const unavailable = !availableColors.has(color); return <button key={color} type="button" disabled={unavailable} aria-label={`Select ${color} color`} title={color} aria-pressed={selectedColor === color} onClick={() => chooseColor(color)} className={`inline-flex min-h-11 items-center gap-2.5 border px-3 py-2 text-xs transition ${selectedColor === color ? "border-[#D8C6A5] bg-[#D8C6A5]/10 ring-1 ring-[#D8C6A5]" : "border-border hover:border-[#242424] hover:bg-[#F1EDE5]"} ${unavailable ? "cursor-not-allowed opacity-35 line-through" : ""}`}><span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border border-black/15 shadow-inner" style={{ backgroundColor: getColorSwatch(color) }} />{color}</button> })}</div>
            </div>
            <div>
              <div className="mb-3 flex items-center justify-between"><label className="text-xs font-semibold uppercase tracking-[0.16em]">Size <span className="font-normal normal-case tracking-normal text-secondary">— {selectedSize}</span></label><button type="button" onClick={() => setSizeGuideOpen(true)} className="flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] underline underline-offset-4"><Ruler className="h-3.5 w-3.5" /> Size Guide</button></div>
              <div className="flex flex-wrap gap-2">{sizes.map(size => { const disabled = !availableSizes.has(size); return <button key={size} type="button" disabled={disabled} aria-pressed={selectedSize === size} onClick={() => chooseSize(size)} className={`min-w-14 border px-4 py-2.5 text-xs transition ${selectedSize === size ? "border-[#242424] bg-[#242424] text-white" : "border-border hover:border-[#242424] hover:bg-[#F1EDE5]"} ${disabled ? "cursor-not-allowed opacity-30 line-through" : ""}`}>{size}</button> })}</div>
            </div>
          </div>}

          <div className="mt-6 flex items-center justify-between border-y border-[#e8e1d6] py-4 text-xs">
            <span className={`flex items-center gap-2 ${inStock ? "text-green-700" : "text-red-600"}`}><span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-green-600" : "bg-red-500"}`} />{inStock ? (availableStock <= (product.lowStock ?? 5) ? `Only ${availableStock} left — order soon` : "In stock and ready to ship") : "Currently out of stock"}</span>
            {inStock && <span className="text-secondary">{availableStock} available</span>}
          </div>

          <div className="mt-5 grid grid-cols-[auto_1fr] gap-3">
            <div className="flex h-12 items-center border border-[#E9E1D5] bg-[#F8F6F1]"><button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid h-full w-11 place-items-center hover:bg-[#F1EDE5]" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button><span className="min-w-10 text-center text-sm" aria-live="polite">{quantity}</span><button type="button" onClick={() => setQuantity(Math.min(Math.max(1, availableStock), quantity + 1))} className="grid h-full w-11 place-items-center hover:bg-[#F1EDE5]" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button></div>
            <button type="button" disabled={!inStock} onClick={handleAddToCart} className="flex h-12 items-center justify-center gap-2 bg-[#D8C6A5] px-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#F8F6F1] transition hover:bg-[#C8B38E] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"><ShoppingBag className="h-4 w-4" /> {inStock ? "Add to Bag" : "Out of Stock"}</button>
          </div>

          <div className="mt-4 space-y-3 border border-[#e8e1d6] bg-[#f3f0e9] px-4 py-4 text-[10px] uppercase tracking-[0.12em] text-[#242424]">
            <p className="flex items-center gap-2"><Sparkles className="h-4 w-4 shrink-0 text-[#D8C6A5]" /> Free standard delivery on orders above PKR 5,000</p>
            <p className="flex items-center gap-2"><Truck className="h-4 w-4 shrink-0 text-[#D8C6A5]" /> Cash on delivery available across Pakistan</p>
            <a href="/shipping" className="ml-6 inline-block text-[9px] font-semibold tracking-[0.16em] text-[#242424] underline underline-offset-4 hover:text-[#242424]">VIEW DELIVERY DETAILS</a>
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-[#e8e1d6] border-y border-[#e8e1d6] py-4 text-center text-[9px] uppercase tracking-[0.1em] text-secondary">
            <div className="px-2"><Truck className="mx-auto mb-2 h-5 w-5 text-charcoal" />Nationwide COD</div>
            <a href="/returns" className="px-2 transition hover:text-[#242424]"><RotateCcw className="mx-auto mb-2 h-5 w-5 text-charcoal" />7-Day Exchange</a>
            <div className="px-2"><ShieldCheck className="mx-auto mb-2 h-5 w-5 text-charcoal" />Secure Checkout</div>
          </div>

          <div className="mt-6 divide-y divide-[#e8e1d6] border-y border-[#e8e1d6]">
            {[
              ["details", "Product Details", <div key="details" className="space-y-3 pb-5 text-sm leading-6 text-secondary">{product.fabric && <p><span className="text-charcoal">Fabric:</span> {product.fabric}</p>}{product.type && <p><span className="text-charcoal">Type:</span> {product.type}</p>}{product.pieces && <p><span className="text-charcoal">Pieces:</span> {product.pieces}</p>}{product.gender && <p><span className="text-charcoal">For:</span> {product.gender}</p>}{product.tags.length > 0 && <p><span className="text-charcoal">Tags:</span> {product.tags.join(", ")}</p>}</div>],
              ["shipping", "Shipping & Returns", <div key="shipping" className="pb-5 text-sm leading-6 text-secondary">Free standard shipping on orders above PKR 5,000. COD available. Items can be returned according to NOORÉ&apos;s return policy.</div>],
              ["care", "Care Guide", <div key="care" className="pb-5 text-sm leading-6 text-secondary">Follow the care instructions on the garment label. For best results, wash similar colours together and avoid harsh bleach.</div>],
            ].map(([id, title, content]) => <div key={String(id)}><button type="button" onClick={() => setOpenInfo(openInfo === id ? null : String(id))} className="flex w-full items-center justify-between py-5 text-left text-xs font-semibold uppercase tracking-[0.14em]">{title}<ChevronDown className={`h-4 w-4 transition ${openInfo === id ? "rotate-180" : ""}`} /></button>{openInfo === id && content}</div>)}
          </div>
        </section>
      </div>

      <ReviewsSection productId={product.id} reviews={product.reviews} />
      <RecommendationShelf productId={product.id} title="You May Also Like" eyebrow="Complete your wardrobe" exclude={[product.id, ...relatedProducts.map(p => p.id)]} />
      <RecommendationShelf productId={product.id} title="Complete the Look" eyebrow="Style it together" exclude={[product.id]} />

      {recentlyViewed.length > 0 && <section className="mt-20 border-t border-border pt-12"><p className="text-[10px] uppercase tracking-[0.2em] text-secondary">For your next visit</p><h2 className="mt-2 font-editorial text-3xl">Recently viewed</h2><div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">{recentlyViewed.map(p => <ProductCard key={p.id} {...p} />)}</div></section>}

      {inStock && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-[#F8F6F1]/95 p-3 shadow-2xl backdrop-blur md:hidden"><div className="flex items-center gap-3"><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{product.name}</p><p className="text-[11px] text-secondary">{money(currentPrice)} · {selectedVariant ? `${selectedVariant.color} / ${selectedVariant.size}` : "Ready to ship"}</p></div><button type="button" onClick={handleAddToCart} className="flex h-11 shrink-0 items-center gap-2 bg-[#D8C6A5] px-5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#F8F6F1]"><ShoppingBag className="h-4 w-4" /> Add to Bag</button></div></div>}

      {sizeGuideOpen && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#171316]/65 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="size-guide-title" onClick={() => setSizeGuideOpen(false)}>
        <div className="relative w-full max-w-md border border-[#D8C6A5]/40 bg-[#F8F6F1] p-7 shadow-2xl" onClick={e => e.stopPropagation()}>
          <button type="button" onClick={() => setSizeGuideOpen(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center border border-[#E9E1D5] bg-[#F8F6F1] transition hover:border-charcoal" aria-label="Close size guide"><X className="h-4 w-4" /></button>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#242424]">NOORÉ fit assistance</p>
          <h2 id="size-guide-title" className="mt-3 font-editorial text-3xl">Find your fit</h2>
          <p className="mt-4 text-sm leading-7 text-secondary">Sizing can vary by style and fabric. For the most accurate fit, compare the size selected above with a similar garment you already own.</p>
          <div className="mt-5 border-l-2 border-[#D8C6A5] bg-[#EEE8DC] px-4 py-3 text-sm leading-6 text-[#242424]">Need exact measurements? Our team can help confirm the fit before you order.</div>
          <a href="/contact" className="mt-6 inline-flex w-full items-center justify-center bg-[#242424] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#3A3A35]">Ask NOORÉ for sizing help</a>
        </div>
      </div>}

      {zoomOpen && <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#171316]/[.97] p-4 pb-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={product.name + " image gallery"} onClick={() => setZoomOpen(false)} onKeyDown={event => { if (event.key === "Escape") setZoomOpen(false); if (event.key === "ArrowLeft") changeImage(-1); if (event.key === "ArrowRight") changeImage(1) }}>
        <button type="button" onClick={() => setZoomOpen(false)} className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 sm:right-7 sm:top-7" aria-label="Close image viewer"><X className="h-5 w-5" /></button>
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center" onClick={event => event.stopPropagation()}>
          {displayImages.length > 1 && <button type="button" onClick={() => changeImage(-1)} className="absolute left-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-5" aria-label="Previous image"><ChevronLeft className="h-6 w-6" /></button>}
          <img src={imageSource(displayImages[selectedImage])} alt={product.name + " enlarged view " + (selectedImage + 1)} onError={() => markImageFailed(displayImages[selectedImage])} className="max-h-full max-w-[calc(100%-5.5rem)] object-contain sm:max-w-[calc(100%-10rem)]" />
          {displayImages.length > 1 && <button type="button" onClick={() => changeImage(1)} className="absolute right-0 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-5" aria-label="Next image"><ChevronRight className="h-6 w-6" /></button>}
        </div>
        <div className="mt-4 flex w-full max-w-2xl flex-col items-center gap-3" onClick={event => event.stopPropagation()}>
          <p className="text-[10px] uppercase tracking-[0.22em] text-white/65">{selectedImage + 1} / {displayImages.length} <span className="mx-2 text-[#D8C6A5]">·</span> {product.name}</p>
          {displayImages.length > 1 && <div className="flex max-w-full gap-2 overflow-x-auto px-1 pb-2">
            {displayImages.map((img, index) => <button key={img + "-lightbox-" + index} type="button" onClick={() => setSelectedImage(index)} aria-label={"View image " + (index + 1)} aria-current={selectedImage === index} className={`h-16 w-12 shrink-0 overflow-hidden border transition sm:h-20 sm:w-16 ${selectedImage === index ? "border-[#D8C6A5] opacity-100" : "border-white/15 opacity-50 hover:opacity-90"}`}><img src={imageSource(img)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>)}
          </div>}
        </div>
      </div>}
    </div>
  )
}
