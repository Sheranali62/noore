import { prisma } from "@/lib/prisma"
import { EditorialLanding } from "@/components/home/editorial-landing"

export const dynamic = "force-dynamic"

export default async function FragrancesPage() {
  const rows = await prisma.product.findMany({
    where: { status: "ACTIVE", category: "Fragrances" },
    orderBy: { createdAt: "desc" },
    take: 16,
    include: { variants: { select: { color: true }, distinct: ["color"] } },
  })

  return (
    <EditorialLanding
      eyebrow="NOORÉ / Fragrances"
      pageClass="noore-fragrances"
      title="A signature, remembered."
      description="Explore the NOORÉ fragrance edit — distinctive scents and thoughtful details for a lasting impression."
      image="https://images.unsplash.com/photo-1594035910387-fea47794261f?w=2200&auto=format&fit=crop"
      href="/products?category=Fragrances"
      cta="Explore Fragrances"
      secondaryTitle="The fragrance edit"
      products={rows.map((product) => ({ ...product, colors: product.variants.map((variant) => variant.color) }))}
    />
  )
}
