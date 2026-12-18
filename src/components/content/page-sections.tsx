import Link from "next/link"
import type { PageSection } from "@/lib/site-page-content-defaults"

export function PageSections({ sections }: { sections: PageSection[] }) {
  if (!sections?.length) return null
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-5 pb-16 md:px-8 md:pb-24">
      {sections.map((section, index) => {
        const image = section.imageUrl ? (
          <div className={section.layout === "image-top" || !section.imageUrl ? "w-full" : "w-full md:w-1/2"}>
            <img src={section.imageUrl} alt={section.imageAlt || section.title || "NOORÉ editorial"} loading="lazy" className={section.layout === "image-top" ? "max-h-[560px] w-full object-cover" : "h-full min-h-[260px] max-h-[560px] w-full object-cover"} />
          </div>
        ) : null
        const copy = (
          <div className="flex w-full flex-col justify-center p-7 sm:p-10 md:w-1/2 md:p-14">
            {section.eyebrow && <p className="text-[9px] font-semibold uppercase tracking-[.28em] text-secondary">{section.eyebrow}</p>}
            {section.title && <h2 className="mt-3 font-editorial text-3xl leading-tight sm:text-4xl md:text-5xl">{section.title}</h2>}
            {section.body && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-secondary">{section.body}</p>}
            {section.buttonText && section.buttonUrl && <Link href={section.buttonUrl} className="mt-6 inline-flex w-fit border border-current/30 px-5 py-3 text-[9px] font-semibold uppercase tracking-[.18em] transition hover:bg-charcoal hover:text-white">{section.buttonText}</Link>}
          </div>
        )
        if (section.layout === "text-only") return (
          <section key={section.id || index} className="border border-border bg-white/40">
            <div className="mx-auto max-w-4xl p-7 sm:p-10 md:p-14">
              {section.eyebrow && <p className="text-[9px] font-semibold uppercase tracking-[.28em] text-secondary">{section.eyebrow}</p>}
              {section.title && <h2 className="mt-3 font-editorial text-3xl sm:text-4xl md:text-5xl">{section.title}</h2>}
              {section.body && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-secondary">{section.body}</p>}
              {section.buttonText && section.buttonUrl && <Link href={section.buttonUrl} className="mt-6 inline-flex border border-current/30 px-5 py-3 text-[9px] font-semibold uppercase tracking-[.18em] transition hover:bg-charcoal hover:text-white">{section.buttonText}</Link>}
            </div>
          </section>
        )
        return (
          <section key={section.id || index} className="overflow-hidden border border-border bg-white/40">
            {section.layout === "image-top" ? <>{image}<div>{copy}</div></> : (
              <div className="flex flex-col md:flex-row">
                {section.layout === "image-right" ? <>{copy}{image}</> : <>{image}{copy}</>}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
