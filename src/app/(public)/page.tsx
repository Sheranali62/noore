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
    <main className="overflow-hidden bg-[#F8F6F1] text-[#242424]">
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

      {/* NOORÉ campaign hero */}
      <section className="relative isolate min-h-[440px] overflow-hidden bg-[#29251f] text-white sm:min-h-[540px] lg:min-h-[620px]">
        <img
          src="https://pnvsb3xclmprtvkz.public.blob.vercel-storage.com/noore/storefront/1797613895627-d5e3786e-0920-40c9-a463-d4903fd6b643-Burgundy-Couture-Among-Roses-CIOSd027cze7SFaUO0LkfzrvQMGx8R.webp"
          alt="NOORÉ seasonal fashion campaign"
          className="absolute inset-0 h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />
        <div className="relative mx-auto flex min-h-[440px] max-w-[1600px] items-end px-5 pb-12 sm:min-h-[540px] sm:px-10 sm:pb-16 lg:min-h-[620px] lg:px-16">
          <div className="max-w-xl">
            <p className="text-[9px] font-semibold uppercase tracking-[.28em] text-white/80">{homepageDesign?.heroKicker || "THE NEW SEASON · NOORÉ"}</p>
            <h1 className="mt-4 font-editorial text-5xl leading-[.95] sm:text-6xl md:text-7xl">{homepageDesign?.heroHeading || "A season of style."}</h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/85">{homepageDesign?.heroDescription || "Discover considered pieces for every moment."}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/new-in" className="inline-flex min-h-11 items-center bg-white px-7 text-[9px] font-semibold uppercase tracking-[.18em] text-[#242424] transition hover:bg-[#E9E1D5]">Shop new in</Link>
              <Link href="/products" className="inline-flex min-h-11 items-center border border-white/80 px-7 text-[9px] font-semibold uppercase tracking-[.18em] text-white transition hover:bg-white hover:text-[#242424]">Shop all</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main shopping categories */}
      <section className="border-b border-[#E9E1D5] bg-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 sm:grid-cols-4">
          {[
            { title: "Ready to Wear", href: "/products?category=Ready%20to%20Wear" },
            { title: "Unstitched", href: "/products?category=Unstitched" },
            { title: "West", href: "/products?category=Western%20Wear" },
            { title: "Accessories", href: "/products?category=Accessories" },
          ].map((item) => (
            <Link key={item.title} href={item.href} className="border-r border-b border-[#E9E1D5] px-4 py-5 text-center text-[10px] font-semibold uppercase tracking-[.16em] transition hover:bg-[#F8F6F1] sm:py-6">
              {item.title}<span className="ml-2 text-[#A88A5B]">↗</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending collection campaigns */}
      <section className="bg-[#F8F6F1] px-4 py-10 sm:px-6 md:px-8 md:py-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-5 flex items-end justify-between border-b border-[#E9E1D5] pb-4">
            <div>
              <p className="text-[9px] uppercase tracking-[.24em] text-[#77736D]">Discover the collection</p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl">The latest edits</h2>
            </div>
            <Link href="/collections" className="text-[9px] font-semibold uppercase tracking-[.16em] underline underline-offset-4">View all</Link>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            {[
              { title: "Ready to Wear", image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Ready%20to%20Wear" },
              { title: "Unstitched", image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Unstitched" },
              { title: "Western Edit", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Western%20Wear" },
              { title: "Accessories", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1100&q=85&auto=format&fit=crop", href: "/products?category=Accessories" },
            ].map((item) => (
              <Link key={item.title} href={item.href} className="group relative isolate overflow-hidden bg-[#E9E1D5] text-white">
                <div className="aspect-[.82] bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${item.image}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-4 sm:inset-x-5 sm:bottom-5">
                  <h3 className="font-editorial text-2xl sm:text-3xl">{item.title}</h3>
                  <span className="mt-2 inline-block border-b border-white/80 pb-1 text-[8px] font-semibold uppercase tracking-[.16em]">Shop now</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-[9px] text-[#77736D]">Temporary campaign photographs — replace with official NOORÉ imagery when ready.</p>
        </div>
      </section>

      {/* New arrivals */}
      {newProducts.length > 0 && (
        <section className="bg-[#F8F6F1] py-12 sm:py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-5 md:px-8">
            <div className="flex items-end justify-between gap-6 border-b border-[#E9E1D5] pb-5">
              <div>
                <p className="text-[9px] uppercase tracking-[0.32em] text-black/40">{homepageDesign?.arrivalsEyebrow || "Just landed"}</p>
                <h2 className="mt-2 font-editorial text-5xl leading-none md:text-6xl">{homepageDesign?.arrivalsHeading || "New In."}</h2>
              </div>
              <Link href="/products" className="text-[9px] font-semibold uppercase tracking-[0.2em] underline underline-offset-4">View all</Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-7 sm:mt-8 sm:gap-x-3 sm:gap-y-9 md:grid-cols-4 md:gap-x-5 md:gap-y-12">
              {newProducts.slice(0, 6).map((product: any) => (
                <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full-width story */}
      <section className="relative min-h-[620px] overflow-hidden bg-[#242424] text-white md:min-h-[760px]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=2200&auto=format&fit=crop')" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent" />
        <div className="relative mx-auto flex min-h-[620px] max-w-[1440px] items-end px-5 pb-12 md:min-h-[760px] md:items-center md:px-8 md:pb-0">
          <div className="max-w-2xl">
            <p className="text-[9px] uppercase tracking-[0.35em] text-white/55">{homepageDesign?.luxuryEyebrow || "The luxury edit"}</p>
            <h2 className="mt-4 font-editorial text-6xl leading-[0.88] md:text-8xl">{homepageDesign?.luxuryHeading || "For evenings that deserve more."}</h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-white/65">{homepageDesign?.luxuryDescription || "Elevated pieces, occasion silhouettes and considered details designed to make an entrance without asking for attention."}</p>
            <Link href={homepageDesign?.luxuryButtonUrl || "/products?category=Luxury"} className="mt-7 inline-block border-b border-white/70 pb-1 text-[9px] font-semibold uppercase tracking-[0.22em]">{homepageDesign?.luxuryButtonText || "Explore the luxury edit"}</Link>
          </div>
        </div>
      </section>

      {/* Trending */}
      {trendingProducts.length > 0 && (
        <section className="bg-[#F8F6F1] py-16 text-[#242424] md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <div className="mb-8 flex items-end justify-between gap-5">
              <div>
                <p className="text-[9px] uppercase tracking-[0.32em] text-[#77736D]">Loved by our customers</p>
                <h2 className="mt-2 font-editorial text-5xl leading-none md:text-6xl">Trending now.</h2>
              </div>
              <Link href="/products?sort=popular" className="text-[9px] font-semibold uppercase tracking-[0.2em] underline underline-offset-4">Shop trending</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4 md:gap-x-5">
              {trendingProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} id={p.id} name={p.name} slug={p.slug} price={p.price} salePrice={p.salePrice} image={p.images[0] || "/placeholder.jpg"} hoverImage={p.images[1]} category={p.category} stock={p.stock} gender={p.gender} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Category strip */}
      <section className="bg-[#F8F6F1] py-12 text-[#242424] sm:py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-8">
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="text-[9px] uppercase tracking-[0.32em] text-[#77736D]">{homepageDesign?.categoriesEyebrow || "Browse the details"}</p>
              <h2 className="mt-2 font-editorial text-5xl leading-none md:text-6xl">{homepageDesign?.categoriesHeading || "Shop by category."}</h2>
            </div>
            <Link href="/products" className="text-[9px] font-semibold uppercase tracking-[0.2em] underline underline-offset-4">View all</Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-2 sm:mt-9 md:grid-cols-5 md:gap-3">
            {categories.map((item) => (
              <Link key={item.name} href={item.href} className="group relative isolate overflow-hidden border border-[#D8C6A5]/35 bg-[#E9E1D5]">
                <div className="aspect-[0.78] bg-cover bg-center transition duration-[900ms] group-hover:scale-[1.05]" style={{ backgroundImage: `url('${categoryImage(item)}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white md:inset-x-5 md:bottom-5">
                  <p className="mb-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#A88A5B]">NOORÉ EDIT</p>
                  <h3 className="font-editorial text-2xl md:text-3xl">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-white/70">{item.description}</p>
                  <span className="mt-2 block text-[8px] font-semibold uppercase tracking-[0.18em] text-[#D8C6A5]">Shop →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Story pair */}
      <section className="mx-auto max-w-[1440px] px-3 py-12 sm:px-5 sm:py-16 md:px-8 md:py-24">
        <div className="grid gap-3 md:grid-cols-2">
          {stories.map((story, index) => (
            <Link key={story.title} href={story.href} className={`group relative min-h-[560px] overflow-hidden bg-black text-white ${index === 1 ? "md:mt-16" : ""}`}>
              <div className="absolute inset-0 bg-cover bg-center transition duration-[1000ms] group-hover:scale-[1.04]" style={{ backgroundImage: `url('${mediaImage(media, 'home:story:' + index, story.image)}')` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-6 bottom-7 md:inset-x-8 md:bottom-9">
                <p className="text-[9px] uppercase tracking-[0.3em] text-white/60">{story.eyebrow}</p>
                <h2 className="mt-3 max-w-xl font-editorial text-5xl leading-[0.92] md:text-6xl">{story.title}</h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-white/65">{story.copy}</p>
                <span className="mt-6 inline-block border-b border-white/70 pb-1 text-[9px] font-semibold uppercase tracking-[0.2em]">Explore story</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* World of inspiration — shoppable editorial looks */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.32em] text-[#77736D]">NOORÉ / STYLE JOURNAL</p>
            <h2 className="mt-3 font-editorial text-4xl leading-none sm:text-5xl md:text-6xl">World of inspiration.</h2>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#77736D]">Click to shop the looks you love.</p>
          </div>
          <div className="mt-9 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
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
                  <h3 className="mt-2 font-editorial text-xl leading-tight sm:text-2xl md:text-3xl">{look.title}</h3>
                  <span className="mt-3 inline-block border-b border-white/70 pb-1 text-[8px] font-semibold uppercase tracking-[0.2em]">Shop this look</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Limited + sale */}
      {(limitedProducts.length > 0 || saleProducts.length > 0) && (
        <section className="border-y border-black/5 bg-white py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <div className="grid gap-14 lg:grid-cols-2">
              {limitedProducts.length > 0 && (
                <div>
                  <div className="mb-7 flex items-end justify-between gap-4 border-b border-black/[0.08] pb-5">
                    <div><p className="text-[9px] uppercase tracking-[0.3em] text-black/40">Limited quantities</p><h2 className="mt-2 font-editorial text-4xl md:text-5xl">Almost gone.</h2></div>
                    <Link href="/products" className="text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">View all</Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:gap-5">
                    {limitedProducts.map((product: any) => <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />)}
                  </div>
                </div>
              )}

              {saleProducts.length > 0 && (
                <div>
                  <div className="mb-7 flex items-end justify-between gap-4 border-b border-black/[0.08] pb-5">
                    <div><p className="text-[9px] uppercase tracking-[0.3em] text-black/40">The price edit</p><h2 className="mt-2 font-editorial text-4xl md:text-5xl">Selected on sale.</h2></div>
                    <Link href="/products?sale=1" className="text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">Shop sale</Link>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:gap-5">
                    {saleProducts.map((product: any) => <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} />)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Journal — latest published stories */}
      {journalPosts.length > 0 && (
        <section className="bg-[#F8F6F1] py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 md:px-8">
            <div className="flex items-end justify-between gap-5">
              <div>
                <p className="text-[9px] uppercase tracking-[0.32em] text-black/40">{homepageDesign?.journalEyebrow || "From the journal"}</p>
                <h2 className="mt-2 font-editorial text-5xl leading-none md:text-6xl">{homepageDesign?.journalHeading || "Notes on style."}</h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-black/55">Ideas, inspiration and thoughtful notes from the world of NOORÉ.</p>
              </div>
              <Link href="/blog" className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.2em] underline underline-offset-4">Read all</Link>
            </div>
            <div className="mt-9 grid gap-8 md:grid-cols-3">
              {journalPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group block min-w-0">
                  <div className="aspect-[1.15] overflow-hidden bg-[#ded5ca]">
                    {post.image ? (
                      <img src={post.image} alt={post.title} loading="lazy" className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-[1.04]" />
                    ) : (
                      <div className="grid h-full w-full place-items-center font-editorial text-3xl text-[#7D806A]">NOORÉ</div>
                    )}
                  </div>
                  <p className="mt-5 text-[8px] font-semibold uppercase tracking-[0.22em] text-black/45">{post.category || "NOORÉ Journal"}{post.publishedAt ? ` · ${new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "short", year: "numeric" }).format(post.publishedAt)}` : ""}</p>
                  <h3 className="mt-2 font-editorial text-3xl leading-tight transition group-hover:text-[#A88A5B] md:text-4xl">{post.title}</h3>
                  {post.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-black/55">{post.excerpt}</p>}
                  <span className="mt-4 inline-block text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">Read story →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Newsletter />

      {/* Philosophy */}
      <section className="bg-[#242424] px-5 py-24 text-white md:py-32">
        <p className="text-[9px] uppercase tracking-[0.35em] text-white/45">{homepageDesign?.brandEyebrow || "The NOORÉ philosophy"}</p>
        <h2 className="mx-auto mt-6 max-w-5xl font-editorial text-5xl leading-[0.92] md:text-7xl">{homepageDesign?.brandHeading || "Designed in Pakistan. Made for everywhere."}</h2>
        <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-white/55">{homepageDesign?.brandDescription || "Heritage, modern silhouettes and thoughtful details — brought together for pieces that feel relevant today and beautiful for years to come."}</p>
        <Link href={homepageDesign?.brandButtonUrl || "/products"} className="mt-8 inline-block border-b border-white/60 pb-1 text-[9px] font-semibold uppercase tracking-[0.22em]">{homepageDesign?.brandButtonText || "Discover NOORÉ"}</Link>
      </section>
    </main>
  )
}
