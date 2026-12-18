"use client"

import Link from "next/link"
import { MessageCircle, PackageSearch, ShoppingBag, ShieldCheck, Truck, ChevronRight } from "lucide-react"
import { SOCIAL_LINKS } from "@/config/social-links"
import { useEffect, useState } from "react"
import { DEFAULT_PAGE_CONTENT } from "@/lib/site-page-content-defaults"

const helpItems = [
  { question: "How can I track my order?", answer: "Use your order number and the email address entered at checkout on our order-tracking page. You can also find your purchases in My Account.", href: "/order-tracking", link: "Track an order" },
  { question: "What payment method is available?", answer: "Cash on Delivery is available across Pakistan. Your order total is shown during checkout before you place the order." },
  { question: "When is shipping free?", answer: "Standard free shipping applies to orders above PKR 5,000. Any applicable delivery charges are shown during checkout." },
  { question: "Where can I see my previous purchases?", answer: "Sign in to your NOORÉ account and open My Orders to view your order history and access tracking.", href: "/account/orders", link: "View my orders" },
]

export default function ContactPage() {
  const [content, setContent] = useState(DEFAULT_PAGE_CONTENT.contact)
  useEffect(() => { let active = true; fetch("/api/storefront-page-content", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(data => { if (active && data?.pages?.contact) setContent(data.pages.contact) }).catch(() => {}); return () => { active = false } }, [])
  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#333A30]">
      <section className="relative overflow-hidden border-b border-[#D8D5CA] bg-[#535F4C] px-5 pb-16 pt-16 sm:pb-20 sm:pt-20">
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-[#535F4C]/[.08] blur-3xl" />
        <div className="relative mx-auto max-w-5xl">
          <p className="text-[10px] font-semibold uppercase tracking-[.28em] text-[#535F4C]">{content.eyebrow}</p>
          <h1 className="mt-4 max-w-2xl font-editorial text-4xl leading-tight sm:text-6xl">{content.title}</h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#c2b8b0] sm:text-base">{content.description}</p>
          <a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#535F4C] px-6 py-3 text-xs font-bold uppercase tracking-[.13em] text-[#F7F6F2] transition hover:bg-[#d8b978]">
            <MessageCircle className="h-4 w-4" /> Chat with us on WhatsApp <ChevronRight className="h-4 w-4" />
          </a>
          <Link href={content.buttonUrl} className="ml-4 mt-8 inline-flex min-h-12 items-center gap-2 text-xs font-semibold uppercase tracking-[.13em] text-[#F7F6F2] underline underline-offset-4">{content.buttonText}</Link>
          <p className="mt-3 text-[11px] text-[#6F756A]">For order-related enquiries, keep your order number ready.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-4 px-5 py-12 sm:grid-cols-3 sm:py-16">
        <Link href="/order-tracking" className="group rounded-2xl border border-[#D8D5CA] bg-[#535F4C] p-6 transition hover:border-[#c6a15b]/70"><PackageSearch className="h-6 w-6 text-[#c6a15b]" /><h2 className="mt-5 font-editorial text-2xl">Track an order</h2><p className="mt-2 text-sm leading-6 text-[#6F756A]">Check your order status with your order number and checkout email.</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#535F4C]">Open tracking <ChevronRight className="h-3.5 w-3.5" /></span></Link>
        <Link href="/account/orders" className="group rounded-2xl border border-[#D8D5CA] bg-[#535F4C] p-6 transition hover:border-[#c6a15b]/70"><ShoppingBag className="h-6 w-6 text-[#c6a15b]" /><h2 className="mt-5 font-editorial text-2xl">My purchases</h2><p className="mt-2 text-sm leading-6 text-[#6F756A]">Sign in to see your order history and purchase details.</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#535F4C]">View my orders <ChevronRight className="h-3.5 w-3.5" /></span></Link>
        <div className="rounded-2xl border border-[#D8D5CA] bg-[#535F4C] p-6"><Truck className="h-6 w-6 text-[#c6a15b]" /><h2 className="mt-5 font-editorial text-2xl">Delivery details</h2><p className="mt-2 text-sm leading-6 text-[#6F756A]">Free standard shipping on orders above PKR 5,000. Cash on Delivery is available across Pakistan.</p><span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#535F4C]"><ShieldCheck className="h-3.5 w-3.5" /> Secure order lookup</span></div>
      </section>
      <section className="mx-auto max-w-3xl px-5 pb-16 sm:pb-24">
        <div className="border-b border-[#D8D5CA] pb-5"><p className="text-[10px] font-semibold uppercase tracking-[.24em] text-[#535F4C]">Quick answers</p><h2 className="mt-3 font-editorial text-3xl sm:text-4xl">{content.secondaryTitle}</h2><p className="mt-3 text-sm leading-6 text-[#6F756A]">{content.secondaryDescription}</p></div>
        <div className="divide-y divide-[#51423a]">{helpItems.map(item => <article key={item.question} className="py-6"><h3 className="text-sm font-semibold text-[#f5f0e7]">{item.question}</h3><p className="mt-2 text-sm leading-7 text-[#6F756A]">{item.answer}</p>{item.href && <Link href={item.href} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#535F4C] hover:text-[#f5dfba]">{item.link} <ChevronRight className="h-3.5 w-3.5" /></Link>}</article>)}</div>
        <div className="mt-8 rounded-2xl border border-[#b8945e]/30 bg-[#535F4C]/[.07] p-6 sm:p-8"><h3 className="font-editorial text-2xl">Still need a hand?</h3><p className="mt-2 text-sm leading-6 text-[#b9aa98]">Send our team a message on WhatsApp and include any relevant order details so we can help you more quickly.</p><a href={SOCIAL_LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-[#e3c58f] hover:text-white"><MessageCircle className="h-4 w-4" /> Contact customer care <ChevronRight className="h-4 w-4" /></a></div>
      </section>
    </main>
  )
}
