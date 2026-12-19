import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { ProductCard } from "@/components/product/product-card"
import { ProductFilters } from "@/components/product/product-filters"
import { ProductSort } from "@/components/product/product-sort"

export const dynamic = "force-dynamic"

export default async function ProductsPage({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  const get = (key: string) => { const value = searchParams?.[key]; return Array.isArray(value) ? value[0] || "" : value || "" }
  const category = get("category")
  const subcategory = get("subcategory")
  const gender = get("gender")
  const collection = get("collection")
  const sale = get("sale") === "1"
  const sort = get("sort") || "newest"
  const page = Math.max(1, parseInt(get("page") || "1", 10) || 1)
  const perPage = 12

  const where: any = { status: "ACTIVE" }
  if (category && category !== "all") where.category = category
  if (subcategory) where.subcategory = subcategory
  if (gender) where.gender = gender
  if (collection) where.collection = collection
  if (sale) where.salePrice = { not: null }

  let orderBy: any = { createdAt: "desc" }
  if (sort === "price-low") orderBy = { price: "asc" }
  if (sort === "price-high") orderBy = { price: "desc" }
  if (sort === "popular") orderBy = { stock: "asc" }

  const [totalCount, products, categoryRows, genderRows, collectionRows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, orderBy, skip: (page - 1) * perPage, take: perPage, include: { variants: { select: { color: true }, distinct: ["color"] } } }),
    prisma.product.findMany({ where: { status: "ACTIVE" }, select: { category: true }, distinct: ["category"], orderBy: { category: "asc" } }),
    prisma.product.findMany({ where: { status: "ACTIVE", gender: { not: null } }, select: { gender: true }, distinct: ["gender"], orderBy: { gender: "asc" } }),
    prisma.product.findMany({ where: { status: "ACTIVE", collection: { not: null } }, select: { collection: true }, distinct: ["collection"], orderBy: { collection: "asc" } }),
  ])

  const totalPages = Math.ceil(totalCount / perPage)
  const title = subcategory || category || collection || gender || (sale ? "Sale" : "Shop All")
  const subtitle = sale ? "Selected pieces, considered prices." : "Discover the latest NOORÉ collection."
  const makePageUrl = (p: number) => {
    const params = new URLSearchParams()
    if (category) params.set("category", category)
    if (subcategory) params.set("subcategory", subcategory)
    if (gender) params.set("gender", gender)
    if (collection) params.set("collection", collection)
    if (sale) params.set("sale", "1")
    if (sort) params.set("sort", sort)
    params.set("page", String(p))
    return `/products?${params.toString()}`
  }

  const editorialImage = gender?.toLowerCase().includes("kid")
    ? "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=1500&auto=format&fit=crop"
    : gender?.toLowerCase().includes("men")
      ? "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1500&auto=format&fit=crop"
      : "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1500&auto=format&fit=crop"

  return <main className="noore-shop-page min-h-screen bg-[#F8F6F1] text-[#28231F]">
    <section className="noore-shop-hero relative isolate overflow-hidden bg-[#28231F] text-[#F8F6F1]">
      <div className="absolute inset-0 -z-20 bg-cover bg-center opacity-35" style={{ backgroundImage: `url("${editorialImage}")` }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#211C1A] via-[#211C1A]/90 to-[#211C1A]/25" />
      <div className="mx-auto grid min-h-[300px] max-w-[1440px] items-end gap-8 px-5 pb-9 pt-12 sm:px-8 sm:pb-12 md:min-h-[390px] md:grid-cols-[1.15fr_.85fr] md:items-center md:px-12 lg:px-16">
        <div className="max-w-2xl">
          <div className="mb-6 flex items-center gap-3 text-[9px] uppercase tracking-[0.28em] text-[#D7C3A0]">
            <Link href="/" className="transition hover:text-white">NOORÉ</Link><span className="text-white/40">/</span><span>THE COLLECTION</span>
          </div>
          <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.34em] text-[#D7C3A0]">CURATED WITH INTENTION</p>
          <h1 className="font-editorial text-5xl leading-[.98] tracking-[-0.04em] text-[#FFFDF8] sm:text-6xl md:text-7xl">{title}</h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#E6DED2] sm:text-base">{subtitle}</p>
          <div className="mt-7 flex items-center gap-4">
            <span className="h-px w-10 bg-[#C7A879]" />
            <span className="text-[9px] uppercase tracking-[0.24em] text-[#E1D0B4]">The NOORÉ edit · {totalCount} {totalCount === 1 ? "piece" : "pieces"}</span>
          </div>
        </div>
        <div className="hidden self-end justify-self-end pb-2 text-right md:block">
          <p className="font-editorial text-2xl italic text-[#F4EBDD]">Elegance in every detail.</p>
          <p className="mt-2 text-[8px] uppercase tracking-[0.3em] text-white/65">Discover · Define · Dress</p>
        </div>
      </div>
    </section>

    <div className="mx-auto max-w-[1440px] px-4 py-7 pb-24 sm:px-7 md:px-10 md:py-10">
      <div className="noore-shop-toolbar mb-7 flex flex-wrap items-center justify-between gap-4 border-y border-[#DED5C8] py-4">
        <div className="flex items-center gap-4">
          <div className="md:hidden">
            <ProductFilters categories={categoryRows.map((x) => x.category)} genders={genderRows.flatMap((x) => x.gender ? [x.gender] : [])} collections={collectionRows.flatMap((x) => x.collection ? [x.collection] : [])} />
          </div>
          <div>
            <p className="font-editorial text-xl leading-none">{title} <span className="font-sans text-[10px] text-[#91877A]">({totalCount})</span></p>
            <p className="mt-1.5 text-[9px] uppercase tracking-[0.16em] text-[#938879]">Showing {products.length} of {totalCount} pieces</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[9px] uppercase tracking-[0.18em] text-[#938879] sm:inline">Arrange by</span>
          <ProductSort currentSort={sort} />
        </div>
      </div>

      <div className="noore-shop-layout grid gap-8 md:grid-cols-[205px_minmax(0,1fr)] lg:grid-cols-[235px_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <div className="sticky top-32 border-r border-[#DED5C8] pr-7">
            <div className="mb-6">
              <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-[#A18458]">A considered selection</p>
              <h2 className="mt-2 font-editorial text-2xl">Refine your edit</h2>
            </div>
            <ProductFilters categories={categoryRows.map((x) => x.category)} genders={genderRows.flatMap((x) => x.gender ? [x.gender] : [])} collections={collectionRows.flatMap((x) => x.collection ? [x.collection] : [])} />
            <div className="mt-10 border-t border-[#DED5C8] pt-5">
              <p className="font-editorial text-lg italic text-[#786B5C]">Made to be treasured.</p>
              <p className="mt-2 text-[9px] uppercase leading-5 tracking-[0.15em] text-[#A0978B]">Thoughtful style. Timeless feeling.</p>
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          {products.length === 0 ? <div className="border border-[#DED5C8] bg-white/50 px-5 py-24 text-center"><p className="text-[9px] uppercase tracking-[0.28em] text-[#A18458]">A little pause</p><h2 className="mt-4 font-editorial text-3xl">Nothing here just yet.</h2><p className="mt-2 text-sm text-[#81796F]">Explore another edit to find your next favourite.</p><Link href="/products" className="mt-7 inline-flex border border-[#28231F] px-8 py-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#28231F] transition hover:bg-[#28231F] hover:text-white">Discover all pieces</Link></div> : <div className="noore-shop-grid grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-11 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} id={product.id} name={product.name} slug={product.slug} price={product.price} salePrice={product.salePrice} image={product.images[0] || "/placeholder.jpg"} hoverImage={product.images[1]} category={product.category} stock={product.stock} gender={product.gender} colors={product.variants.map((variant) => variant.color)} />)}
          </div>}
        </div>
      </div>

      {totalPages > 1 && <nav className="noore-shop-pagination mt-16 flex items-center justify-center gap-2" aria-label="Pagination">{Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => <Link key={p} href={makePageUrl(p)} className={`grid h-10 w-10 place-items-center text-[10px] transition ${p === page ? "bg-[#28231F] text-white" : "border border-[#DED5C8] bg-white/40 text-[#62594E] hover:border-[#28231F]"}`}>{p}</Link>)}</nav>}
    </div>
  </main>
}
