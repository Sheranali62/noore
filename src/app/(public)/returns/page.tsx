import Link from "next/link"
import { ArrowLeft, MessageCircle, RefreshCw } from "lucide-react"
import { SOCIAL_LINKS } from "@/config/social-links"
import { getPageContent } from "@/lib/site-page-content"
import { PageSections } from "@/components/content/page-sections"

export const dynamic = "force-dynamic"
export default async function ReturnsPage() {
  const p = (await getPageContent()).returns
  return (
    <>
    <main className="min-h-screen bg-[#F7F6F2] text-[#333A30]">
      <section className="border-b border-[#D8D5CA] bg-[#535F4C] px-5 py-16 sm:py-20"><div className="mx-auto max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#535F4C] hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Back to NOORÉ</Link>
        <p className="mt-9 text-[10px] font-semibold uppercase tracking-[.28em] text-[#535F4C]">{p.eyebrow}</p>
        <h1 className="mt-4 font-editorial text-4xl sm:text-6xl">{p.title}</h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-[#6F756A]">{p.description}</p>
      </div></section>
      <section className="mx-auto max-w-4xl space-y-5 px-5 py-12 sm:py-16">
        <article className="rounded-2xl border border-[#C2C5B0] bg-[#535F4C]/[.07] p-6 sm:p-8"><RefreshCw className="h-6 w-6 text-[#c6a15b]" /><h2 className="mt-4 font-editorial text-2xl">{p.secondaryTitle}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#6F756A]">{p.secondaryDescription}</p></article>
        <article className="rounded-2xl border border-[#D8D5CA] bg-[#535F4C] p-6 sm:p-8"><h2 className="font-editorial text-2xl">How to request an exchange</h2><ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-7 text-[#6F756A]"><li>Message our customer care team within the 7-day window.</li><li>Share your order number and the item you need help with.</li><li>Wait for the team to confirm eligibility and provide return or exchange instructions before shipping anything.</li></ol></article>
        <article className="rounded-2xl border border-[#D8D5CA] bg-[#535F4C] p-6 sm:p-8"><h2 className="font-editorial text-2xl">Important information</h2><p className="mt-3 text-sm leading-7 text-[#6F756A]">Exchange eligibility, item condition requirements, exclusions and any applicable shipping costs must be confirmed by our customer care team for your specific order. Please do not dispatch an item until you have received instructions. This page does not promise a cash refund; contact us if your item arrived damaged, incorrect or incomplete so we can review it.</p></article>
        <div className="flex flex-col gap-3 rounded-2xl border border-[#D8D5CA] p-6 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-editorial text-xl">Start an exchange request</h2><p className="mt-1 text-xs text-[#6F756A]">Have your order reference ready.</p></div><Link href={p.buttonUrl} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#535F4C] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#F7F6F2]">{p.buttonText} <MessageCircle className="h-4 w-4" /></Link></div>
      </section>
    </main><PageSections sections={p.sections}/></>
  )
}
