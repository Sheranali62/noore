import { prisma } from "@/lib/prisma"
import { EditorialLanding } from "@/components/home/editorial-landing"

export const dynamic = "force-dynamic"

export default async function AccessoriesPage() {
  const rows = await prisma.product.findMany({
    where: { status: "ACTIVE", category: "Accessories" },
    orderBy: { createdAt: "desc" },
    take: 16,
    include: { variants: { select: { color: true }, distinct: ["color"] } },
  })

  return (
    <EditorialLanding
      eyebrow="NOORÉ / Accessories"
      pageClass="noore-accessories"
      title="The finishing touch."
      description="Discover considered finishing touches, from everyday essentials to statement accessories that complete the look."
      image="https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=2200&auto=format&fit=crop"
      href="/products?category=Accessories"
      cta="Explore Accessories"
      secondaryTitle="The accessories edit"
      products={rows.map((product) => ({ ...product, colors: product.variants.map((variant) => variant.color) }))}
    />
  )
}
