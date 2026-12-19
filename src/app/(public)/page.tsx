export const dynamic = "force-dynamic"
export const revalidate = 0

import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { getStorefrontMedia, mediaImage } from "@/lib/storefront-media"
import { ProductCard } from "@/components/product/product-card"
import { Newsletter } from "@/components/home/newsletter"
import { normalizeHomepageDesign } from "@/lib/homepage-design"
import { cookies } from "next/headers"
import {
  getDominantInterest,
  PERSONALIZATION_COOKIE,
  scoreProductInterest,
  type InterestSegment,
} from "@/lib/personalization"

const worlds = [
  {
    title: "Ready to Wear",
    eyebrow: "The everyday edit",
    copy: "Refined silhouettes and effortless pieces for the modern wardrobe.",
    href: "/products?category=Ready%20to%20Wear",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1500&auto=format&fit=crop",
  },
  {
    title: "Unstitched",
    eyebrow: "The fabric story",
    copy: "Beautiful fabrics, considered details and room for your own expression.",
    href: "/products?category=Unstitched",
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1500&auto=format&fit=crop",
  },
  {
    title: "Formals",
    eyebrow: "The occasion edit",
    copy: "Elevated occasionwear for celebrations and unforgettable moments.",
    href: "/products?category=Formals",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1500&auto=format&fit=crop",
  },
]

const categories = [
  { name: "Ready to Wear", href: "/products?category=Ready%20to%20Wear", fallback: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&auto=format&fit=crop", category: "Ready to Wear", description: "Modern silhouettes for every day and every occasion." },
  { name: "Unstitched", href: "/products?category=Unstitched", fallback: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1200&q=85&auto=format&fit=crop", category: "Unstitched", description: "Beautiful fabrics and thoughtfully finished details." },
  { name: "Formals", href: "/products?category=Formals", fallback: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&auto=format&fit=crop", category: "Formals", description: "Elevated looks for celebrations and special moments." },
  { name: "Western Wear", href: "/products?category=Western%20Wear", fallback: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&auto=format&fit=crop", category: "Western Wear", description: "Contemporary essentials with a refined point of view." },
  { name: "Accessories", href: "/products?category=Accessories", fallback: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1200&auto=format&fit=crop", category: "Accessories", description: "The finishing touches to complete your look." },
]

const stories = [
  {
    eyebrow: "The Western Edit",
    title: "A new point of view.",
    copy: "Modern proportions, effortless layers and considered everyday pieces.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1800&q=85&auto=format&fit=crop",
    href: "/products?category=Western%20Wear",
  },
  {
    eyebrow: "The finishing touch",
    title: "Details make the difference.",
    copy: "Discover accessories chosen to bring every look together.",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1800&q=85&auto=format&fit=crop",
    href: "/products?category=Accessories",
  },
]

function readInterest(): { segment: InterestSegment | null; scores: Record<InterestSegment, number> } {
  try {
    const raw = cookies().get(PERSONALIZATION_COOKIE)?.value
    if (!raw) return { segment: null, scores: { women: 0, men: 0, kids: 0 } }
    const parsed = JSON.parse(decodeURIComponent(raw))
    const scores = {
      women: Number(parsed?.women) || 0,
      men: Number(parsed?.men) || 0,
      kids: Number(parsed?.kids) || 0,
    }
    return { segment: getDominantInterest(scores), scores }
  } catch {
    return { segment: null, scores: { women: 0, men: 0, kids: 0 } }
  }
}

function personalize<
  T extends {
    gender?: string | null
    category?: string | null
    subcategory?: string | null
    type?: string | null
    tags?: string[]
    name?: string | null
  },
>(products: T[], segment: InterestSegment | null) {
  if (!segment) return products
  return [...products].sort((a, b) => scoreProductInterest(b)[segment] - scoreProductInterest(a)[segment])
}

export default async function HomePage() {
  const { segment: interest } = readInterest()
  const media = await getStorefrontMedia()

  const [newRaw, saleRaw, limitedRaw, popularGroups, categoryImageRows, journalPosts, designRow, heroCampaign] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      take: 24,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE", salePrice: { not: null } },
      take: 12,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE", stock: { gt: 0, lte: 5 } },
      take: 12,
      orderBy: { stock: "asc" },
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 8,
    }),
    prisma.product.findMany({
      where: {
        status: "ACTIVE",
        OR: [
          { gender: { in: ["Women", "WOMEN", "women", "Men", "MEN", "men", "Kids", "KIDS", "kids", "Children"] } },
          { category: { in: ["Unstitched", "Luxury"] } },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 250,
      select: { category: true, gender: true, images: true },
    }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 3,
      select: { id: true, title: true, slug: true, category: true, excerpt: true, image: true, author: true, publishedAt: true },
    }),
    prisma.setting.findUnique({ where: { key: "homepage_design" }, select: { value: true } }),
    prisma.heroBanner.findFirst({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
  ])

  let campaignVideo: { desktop?: string; mobile?: string; poster?: string } = {}
  try {
    if (heroCampaign?.video) {
      const parsed = JSON.parse(heroCampaign.video)
      if (parsed && typeof parsed === "object") campaignVideo = parsed
      else campaignVideo = { desktop: heroCampaign.video }
    }
  } catch {
    if (heroCampaign?.video) campaignVideo = { desktop: heroCampaign.video }
  }

  let homepageDesign: ReturnType<typeof normalizeHomepageDesign> | null = null
  try { if (designRow?.value) homepageDesign = normalizeHomepageDesign(JSON.parse(designRow.value)) } catch {}

  const newProducts = personalize(newRaw, interest).slice(0, 8)
  const saleProducts = personalize(saleRaw, interest).slice(0, 4)
  const limitedProducts = personalize(limitedRaw, interest).slice(0, 4)

  const popularIds = popularGroups.map((x: any) => x.productId)
  const popularProducts = popularIds.length
    ? await prisma.product.findMany({ where: { id: { in: popularIds }, status: "ACTIVE" } })
    : []
  const popularMap = new Map(popularProducts.map((p) => [p.id, p]))
  const trendingProducts = personalize(
    popularIds.map((id: string) => popularMap.get(id)).filter(Boolean) as typeof popularProducts,
    interest,
  )

  const categoryImage = (item: (typeof categories)[number]) => {
    const matchingProduct = categoryImageRows.find(
      (product) => product.category.toLowerCase() === item.category.toLowerCase(),
    )
    return mediaImage(media, "home:category:" + item.name.toLowerCase(), matchingProduct?.images?.[0] || item.fallback)
  }

  const interestLabel =
    interest === "women"
      ? "Your edit · Women"
      : interest === "men"
        ? "Your edit · Men"
        : interest === "kids"
          ? "Your edit · Kids"
          : null

  return (
    <main className="noore-home overflow-hidden bg-[#F8F6F1] text-[#242424]">
      {interestLabel && (
        <div className="border-b border-[#E9E1D5] bg-[#242424] text-white">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 md:px-8">
            <p className="text-[9px] font-semibold uppercase tracking-[0.24em]">{interestLabel}</p>
            <Link href={`/products?gender=${interest}`} className="text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">
              Shop your edit
            </Link>
          </div>
        </div>
      )}

      {/* Main seasonal campaign */}
      <section className="noore-home-hero relative isolate min-h-[560px] overflow-hidden bg-[#29251f] text-white sm:min-h-[680px] lg:min-h-[790px]">
        <img
          src={heroCampaign?.mobileImage || "https://pnvsb3xclmprtvkz.public.blob.vercel-storage.com/noore/storefront/1797613895627-d5e3786e-0920-40c9-a463-d4903fd6b643-Burgundy-Couture-Among-Roses-CIOSd027cze7SFaUO0LkfzrvQMGx8R.webp"}
          alt="NOORÉ seasonal fashion campaign"
          className={`absolute inset-0 h-full w-full object-cover object-center ${campaignVideo.mobile ? "hidden" : ""}`}
          fetchPriority="high"
        />
        {campaignVideo.desktop && <video key={campaignVideo.desktop} src={campaignVideo.desktop} poster={campaignVideo.poster || undefined} autoPlay muted loop playsInline preload="metadata" aria-label="NOORÉ desktop fashion campaign" className="absolute inset-0 hidden h-full w-full object-cover object-center md:block" />}
        {campaignVideo.mobile && <video key={campaignVideo.mobile} src={campaignVideo.mobile} poster={campaignVideo.poster || undefined} autoPlay muted loop playsInline preload="metadata" aria-label="NOORÉ mobile fashion campaign" className="absolute inset-0 h-full w-full object-cover object-center md:hidden" />}
        <div className="absolute inset-0 bg-gradient-to-r from-[#17130f]/80 via-[#17130f]/38 to-[#17130f]/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
        <div className="absolute right-6 top-8 hidden border border-white/35 px-5 py-4 text-center backdrop-blur-sm md:block"><span className="block text-[8px] uppercase tracking-[.3em] text-white/75">The NOORÉ</span><span className="mt-1 block font-editorial text-xl italic">New Season</span></div>
        <div className="relative mx-auto flex min-h-[500px] max-w-[1600px] items-end px-5 pb-16 sm:min-h-[680px] sm:px-10 sm:pb-24 lg:min-h-[790px] lg:px-16">
          <div className="noore-hero-copy max-w-2xl">
            <p className="inline-flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[.32em] text-[#E7D3B4]"><span className="h-px w-8 bg-[#D8C6A5]" />{homepageDesign?.heroKicker || "THE NEW SEASON · NOORÉ"}</p>
            <h1 className="mt-5 max-w-[780px] font-editorial text-6xl leading-[.88] tracking-[-.045em] sm:text-7xl md:text-[104px]">{homepageDesign?.heroHeading || "A season of style."}</h1>
            <p className="mt-7 max-w-lg border-l border-[#D8C6A5] pl-5 text-sm leading-7 text-white/90 sm:text-base sm:leading-8">{homepageDesign?.heroDescription || "Discover considered pieces for every moment."}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/new-in" className="noore-hero-primary inline-flex min-h-12 items-center justify-center bg-[#E5D1B0] px-9 text-[9px] font-semibold uppercase tracking-[.22em] text-[#242424] transition duration-300 hover:bg-white">Shop new in</Link>
              <Link href="/products" className="inline-flex min-h-12 items-center justify-center border border-white/75 bg-black/10 px-9 text-[9px] font-semibold uppercase tracking-[.22em] text-white backdrop-blur-sm transition duration-300 hover:bg-white hover:text-[#242424]">Shop all</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sapphire-style category-led shopping navigation */}
      <nav aria-label="Shop departments" className="border-b border-[#E9E1D5] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-x-7 gap-y-0 overflow-x-auto px-5 py-5 text-center sm:gap-x-12 md:py-6">
          {[
            { title: "New In", href: "/new-in" },
            { title: "Accessories", href: "/products?category=Accessories" },
            { title: "Ready to Wear", href: "/products?category=Ready%20to%20Wear" },
            { title: "Unstitched", href: "/products?category=Unstitched" },
            { title: "West", href: "/products?category=Western%20Wear" },
            { title: "Sale", href: "/sale" },
          ].map((item) => (
            <Link key={item.title} href={item.href} className="shrink-0 text-[9px] font-semibold uppercase tracking-[.16em] text-[#35332f] transition hover:text-[#A88A5B]">{item.title}</Link>
          ))}
        </div>
      </nav>

      {/* Four campaign tiles */}
      <section className="noore-collections bg-white px-4 py-14 sm:px-6 md:px-8 md:py-20">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-7 flex items-end justify-between border-b border-[#E9E1D5] pb-5">
            <div>
              <p className="text-[9px] uppercase tracking-[.24em] text-[#77736D]">The NOORÉ edit</p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl">Discover the collections</h2>
            </div>
            <Link href="/collections" className="text-[9px] font-semibold uppercase tracking-[.16em] underline underline-offset-4">View all</Link>
          </div>
          <div className="noore-collection-grid grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {[
              { title: "New Season", image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1100&q=85&auto=format&fit=crop", href: "/new-in" },
              { title: "Unstitched Edit", image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Unstitched" },
              { title: "The Western Edit", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Western%20Wear" },
              { title: "Finishing Touches", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Accessories" },
            ].map((item) => (
              <Link key={item.title} href={item.href} className="noore-collection-tile group relative isolate overflow-hidden bg-[#E9E1D5] text-white">
                <div className="aspect-[.78] bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${item.image}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-4 sm:inset-x-5 sm:bottom-5">
                  <h3 className="font-editorial text-xl sm:text-2xl">{item.title}</h3>
                  <span className="mt-2 inline-block border-b border-white/80 pb-1 text-[8px] font-semibold uppercase tracking-[.16em]">Shop now</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[9px] text-[#77736D]">Campaign photography is illustrative and can be replaced with NOORÉ-owned imagery.</p>
        </div>
      </section>

      {/* New arrivals product rail */}
      {newProducts.length > 0 && (
        <section className="noore-home-products bg-[#F8F6F1] py-16 sm:py-20 md:py-24">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-5 md:px-8">
            <div className="flex items-end justify-between gap-6 border-b border-[#E9E1D5] pb-5">
              <div><p className="text-[9px] uppercase tracking-[0.32em] text-black/40">Just landed</p><h2 className="mt-2 font-editorial text-4xl leading-none md:text-5xl">New In.</h2></div>
              <Link href="/new-in" className="text-[9px] font-semibold uppercase tracking-[0.2em] underline underline-offset-4">View all</Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-4 sm:gap-x-4 md:gap-x-6">
              {newProducts.slice(0, 8).map((product: any) => (
                <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category tabs and genuine best sellers */}
      <section className="noore-trending bg-white py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[.28em] text-[#77736D]">The pieces everyone is viewing</p>
            <h2 className="mt-2 font-editorial text-4xl md:text-5xl">Trending now</h2>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-3 border-b border-[#E9E1D5] pb-4 text-[9px] font-semibold uppercase tracking-[.15em]">
            {[
              ["Ready to Wear", "/products?category=Ready%20to%20Wear"],
              ["Unstitched", "/products?category=Unstitched"],
              ["West", "/products?category=Western%20Wear"],
              ["Combo Picks", "/products?collection=Combo%20Picks"],
            ].map(([label, href]) => <Link key={label} href={href} className="transition hover:text-[#A88A5B]">{label}</Link>)}
          </div>
          {trendingProducts.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-4 md:gap-x-5">
              {trendingProducts.slice(0, 8).map((product: any) => (
                <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-[#77736D]">New collection pieces will appear here as soon as products are added to the NOORÉ catalogue.</p>
          )}
        </div>
      </section>

      {/* Category-led product discovery */}
      <section className="bg-[#F8F6F1] py-12 md:py-16">
        <div className="mx-auto max-w-[1440px] space-y-12 px-4 sm:px-6 md:px-8">
          {[
            { name: "Ready to Wear", href: "/products?category=Ready%20to%20Wear" },
            { name: "Unstitched", href: "/products?category=Unstitched" },
            { name: "West", href: "/products?category=Western%20Wear" },
            { name: "Combo Picks", href: "/products?collection=Combo%20Picks" },
          ].map((group) => {
            const matching = newProducts.filter((product: any) => {
              const category = String(product.category || "").toLowerCase()
              return group.name === "West" ? category.includes("western") || category === "west" : group.name === "Combo Picks" ? String(product.collection || "").toLowerCase() === "combo picks" : category === group.name.toLowerCase()
            }).slice(0, 4)
            if (!matching.length) return null
            return (
              <div key={group.name}>
                <div className="mb-5 flex items-end justify-between border-b border-[#E9E1D5] pb-4">
                  <h2 className="font-editorial text-3xl md:text-4xl">{group.name}</h2>
                  <Link href={group.href} className="text-[9px] font-semibold uppercase tracking-[.16em] underline underline-offset-4">Shop all</Link>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
                  {matching.map((product: any) => <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />)}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Brand journal / inspiration */}
      <section className="noore-journal bg-white py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
          <div className="mb-8 text-center">
            <p className="text-[9px] uppercase tracking-[.3em] text-[#77736D]">NOORÉ / STYLE JOURNAL</p>
            <h2 className="mt-3 font-editorial text-4xl md:text-5xl">World of inspiration.</h2>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            {[
              { title: "The modern muse", tag: "Ready to wear", href: "/products?category=Ready%20to%20Wear", image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&auto=format&fit=crop" },
              { title: "A softer statement", tag: "Unstitched", href: "/products?category=Unstitched", image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1000&auto=format&fit=crop" },
              { title: "After hours", tag: "Formals", href: "/products?category=Formals", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000&auto=format&fit=crop" },
              { title: "Everyday, elevated", tag: "Western edit", href: "/products?category=Western%20Wear", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&auto=format&fit=crop" },
            ].map((look) => (
              <Link key={look.title} href={look.href} className="group relative isolate overflow-hidden bg-[#E9E1D5] text-white">
                <div className="aspect-[0.72] bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${look.image}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-4 sm:inset-x-5 sm:bottom-6">
                  <p className="text-[8px] uppercase tracking-[0.2em] text-white/70">{look.tag}</p>
                  <h3 className="mt-2 font-editorial text-xl leading-tight sm:text-2xl">{look.title}</h3>
                  <span className="mt-3 inline-block border-b border-white/70 pb-1 text-[8px] font-semibold uppercase tracking-[0.2em]">Explore</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Real sale products only */}
      {saleProducts.length > 0 && (
        <section className="bg-[#F8F6F1] py-12 md:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
            <div className="mb-6 flex items-end justify-between border-b border-[#E9E1D5] pb-4">
              <div><p className="text-[9px] uppercase tracking-[.25em] text-[#77736D]">Selected pieces</p><h2 className="mt-2 font-editorial text-4xl">Sale edit</h2></div>
              <Link href="/sale" className="text-[9px] font-semibold uppercase tracking-[.16em] underline underline-offset-4">Shop sale</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5">
              {saleProducts.slice(0, 4).map((product: any) => <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />)}
            </div>
          </div>
        </section>
      )}

      {journalPosts.length > 0 && (
        <section className="bg-white py-14 md:py-20">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <div className="flex items-end justify-between gap-5">
              <div><p className="text-[9px] uppercase tracking-[.28em] text-[#77736D]">From NOORÉ</p><h2 className="mt-2 font-editorial text-4xl md:text-5xl">Notes on style.</h2></div>
              <Link href="/blog" className="text-[9px] font-semibold uppercase tracking-[.16em] underline underline-offset-4">Read all</Link>
            </div>
            <div className="mt-8 grid gap-7 md:grid-cols-3">
              {journalPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group block min-w-0">
                  <div className="aspect-[1.15] overflow-hidden bg-[#ded5ca]">{post.image ? <img src={post.image} alt={post.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="grid h-full w-full place-items-center font-editorial text-3xl text-[#7D806A]">NOORÉ</div>}</div>
                  <p className="mt-4 text-[8px] font-semibold uppercase tracking-[.2em] text-black/45">{post.category || "NOORÉ Journal"}</p>
                  <h3 className="mt-2 font-editorial text-2xl">{post.title}</h3>
                  {post.excerpt && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#77736D]">{post.excerpt}</p>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-[#242424] px-5 py-16 text-center text-white md:py-24">
        <p className="text-[9px] uppercase tracking-[.3em] text-white/55">NOORÉ</p>
        <h2 className="mt-3 font-editorial text-3xl md:text-4xl">Elegance in Every Detail.</h2>
        <p className="mx-auto mt-3 max-w-lg text-xs leading-6 text-white/65">Thoughtful design, timeless style and pieces made to become part of your story.</p>
        <Link href="/products" className="mt-6 inline-block border-b border-white/70 pb-1 text-[9px] font-semibold uppercase tracking-[.18em]">Explore the collection</Link>
      </section>
      <div className="bg-white"><Newsletter /></div>
    </main>
  )
}
