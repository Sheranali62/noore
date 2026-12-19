import Link from "next/link"
import { getPageContent } from "@/lib/site-page-content"

const collections = [
  ["Luxury", "Elevated silhouettes for evenings, occasions and timeless dressing.", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1800&auto=format&fit=crop", "/products?category=Luxury"],
  ["Festive", "Rich textures and expressive dressing for Eid, celebrations and gatherings.", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1800&auto=format&fit=crop", "/products?collection=Festive%202026"],
  ["Wedding Guest", "Polished looks made for mehndi, baraat, walima and every invitation.", "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1800&auto=format&fit=crop", "/products?category=Formal"],
  ["Bridal & Occasion", "Statement dressing for the moments that deserve something unforgettable.", "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1800&auto=format&fit=crop", "/products?category=Luxury"],
  ["Lawn & Summer", "Lightweight seasonal dressing for bright days and easy elegance.", "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=1800&auto=format&fit=crop", "/products?collection=Lawn"],
  ["Winter Edit", "Layered textures, deeper tones and refined cold-weather essentials.", "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=1800&auto=format&fit=crop", "/products?collection=Winter"],
  ["Everyday", "Effortless pieces designed for the rhythm of everyday life.", "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=1800&auto=format&fit=crop", "/products?category=Casual"],
  ["New Season", "Fresh silhouettes and considered pieces from the latest NOORÉ edit.", "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=1800&auto=format&fit=crop", "/products?sort=newest"],
  ["Best Sellers", "The pieces our customers keep coming back to.", "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1800&auto=format&fit=crop", "/products?sort=popular"],
  ["Sale Edit", "Exceptional pieces, thoughtfully reduced for a limited time.", "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1800&auto=format&fit=crop", "/products?sale=1"],
]

const departments = [
  ["Women", "Sarees, shalwar kameez, 2-piece, 3-piece, pret and occasionwear.", "/women"],
  ["Men", "Shalwar kameez, kurtas, waistcoats, suits and everyday essentials.", "/men"],
  ["Kids", "Girls’ and boys’ festive, casual and occasion dressing.", "/kids"],
]

export const dynamic = "force-dynamic"
export default async function CollectionsPage() {
  const p = (await getPageContent()).collections
  return (
    <main className="noore-collections-page bg-[#F8F6F1] text-[#242424]">
      <section className="noore-collections-intro relative overflow-hidden border-b border-[#E9E1D5]">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#77736D]">{p.eyebrow}</p>
          <h1 className="mt-4 max-w-4xl font-editorial text-5xl leading-[.95] md:text-8xl">{p.title}</h1>
          <p className="mt-7 max-w-2xl text-sm leading-7 text-[#77736D]">{p.description}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {departments.map(([name, copy, href]) => <Link key={name} href={href} className="rounded-full border border-[#D8C6A5] px-5 py-3 text-[9px] font-semibold uppercase tracking-[0.18em] transition hover:bg-[#242424] hover:text-white">{name}</Link>)}
          </div>
        </div>
      </section>

      <section className="noore-collections-grid-section mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="mb-9 flex items-end justify-between gap-5">
          <div><p className="text-[9px] uppercase tracking-[0.28em] text-[#77736D]">The NOORÉ edit</p><h2 className="mt-2 font-editorial text-4xl md:text-5xl">{p.secondaryTitle}</h2></div>
          <Link href={p.buttonUrl} className="hidden text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4 md:block">{p.buttonText}</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map(([name, copy, image, href], i) => (
            <Link href={href} key={name} className={`noore-collection-tile group relative overflow-hidden bg-[#242424] text-white ${i === 0 || i === 3 ? "sm:row-span-2 min-h-[620px]" : "min-h-[430px]"}`}>
              <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" loading={i < 3 ? "eager" : "lazy"} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <p className="text-[9px] uppercase tracking-[0.25em] text-white/65">Collection</p>
                <h3 className="mt-2 font-editorial text-4xl">{name}</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/75">{copy}</p>
                <span className="mt-5 inline-block text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4">Explore collection</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="noore-collections-departments border-y border-[#E9E1D5] bg-[#F1EDE5]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8 md:py-20">
          {departments.map(([name, copy, href]) => <Link href={href} key={name} className="group border-t border-[#E9E1D5] pt-5"><p className="text-[9px] uppercase tracking-[0.28em] text-[#77736D]">Shop</p><h2 className="mt-2 font-editorial text-4xl">{name}</h2><p className="mt-3 text-sm leading-6 text-[#77736D]">{copy}</p><span className="mt-5 inline-block text-[9px] font-semibold uppercase tracking-[0.18em] underline underline-offset-4 group-hover:no-underline">View department</span></Link>)}
        </div>
      </section>
    </main>
  )
}
