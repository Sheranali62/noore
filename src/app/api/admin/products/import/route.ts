import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/admin"

export const dynamic = "force-dynamic"
const ROLES = ["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER"] as const
const STATUSES = ["DRAFT", "ACTIVE", "ARCHIVED", "OUT_OF_STOCK"] as const

type Row = Record<string, unknown>
type CleanRow = {
  row: number; name: string; slug: string; sku: string; category: string
  description: string | null; subcategory: string | null; collection: string | null
  gender: string | null; type: string | null; fabric: string | null
  price: number; salePrice: number | null; stock: number; lowStock: number
  images: string[]; tags: string[]; status: typeof STATUSES[number]
  variants: { color: string; size: string; sku: string; price: number | null; stock: number; images: string[] }[]
}
const str = (v: unknown) => String(v ?? "").trim()
const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const optional = (v: unknown) => str(v) || null
const list = (v: unknown) => str(v).split("|").map(x => x.trim()).filter(Boolean)
function validate(rows: Row[]) {
  const errors: { row: number; message: string }[] = []
  const clean: CleanRow[] = []
  const seenSku = new Set<string>(), seenSlug = new Set<string>(), seenVariantSku = new Set<string>()
  if (!Array.isArray(rows) || rows.length === 0) return { clean, errors: [{ row: 0, message: "Upload a CSV containing at least one product row." }] }
  if (rows.length > 200) return { clean, errors: [{ row: 0, message: "Import is limited to 200 products per batch." }] }
  rows.forEach((raw, index) => {
    const row = index + 2
    const name = str(raw.name), sku = str(raw.sku).toUpperCase(), category = str(raw.category)
    const slug = slugify(str(raw.slug) || name)
    const price = Number(raw.price), stock = Number(raw.stock ?? 0)
    const salePrice = str(raw.salePrice) ? Number(raw.salePrice) : null
    const lowStock = str(raw.lowStock) ? Number(raw.lowStock) : 5
    let invalid = false
    const fail = (message: string) => { errors.push({ row, message }); invalid = true }
    if (!name || !sku || !category || !slug) fail("Name, SKU, category and a valid slug are required.")
    if (!Number.isFinite(price) || price < 0) fail("Price must be a valid non-negative number.")
    if (!Number.isInteger(stock) || stock < 0) fail("Stock must be a whole number of 0 or more.")
    if (!Number.isInteger(lowStock) || lowStock < 0) fail("Low-stock threshold must be a whole number of 0 or more.")
    if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0 || salePrice > price)) fail("Sale price must be between 0 and the regular price.")
    const statusText = str(raw.status || "DRAFT").toUpperCase()
    if (!STATUSES.includes(statusText as any)) fail("Status must be DRAFT, ACTIVE, ARCHIVED or OUT_OF_STOCK.")
    if (seenSku.has(sku)) fail("Duplicate product SKU in this file.")
    if (seenSlug.has(slug)) fail("Duplicate product slug in this file.")
    seenSku.add(sku); seenSlug.add(slug)
    let variants: CleanRow["variants"] = []
    if (str(raw.variants)) {
      try {
        const parsed = JSON.parse(str(raw.variants))
        if (!Array.isArray(parsed)) throw new Error()
        variants = parsed.map((v: any) => ({
          color: str(v.color), size: str(v.size), sku: str(v.sku).toUpperCase(),
          price: v.price === "" || v.price == null ? null : Number(v.price),
          stock: Number(v.stock ?? 0), images: Array.isArray(v.images) ? v.images.map(str).filter(Boolean) : [],
        }))
        for (const v of variants) {
          if (!v.color || !v.size || !v.sku || !Number.isInteger(v.stock) || v.stock < 0 || (v.price !== null && (!Number.isFinite(v.price) || v.price < 0))) fail("Each variant needs color, size, unique SKU and valid stock/price.")
          if (seenVariantSku.has(v.sku) || seenSku.has(v.sku)) fail("Duplicate variant SKU in this file.")
          seenVariantSku.add(v.sku)
        }
      } catch { fail("Variants must be valid JSON array data.") }
    }
    if (!invalid) clean.push({
      row, name, slug, sku, category, description: optional(raw.description), subcategory: optional(raw.subcategory),
      collection: optional(raw.collection), gender: optional(raw.gender), type: optional(raw.type), fabric: optional(raw.fabric),
      price, salePrice, stock: variants.length ? variants.reduce((sum, v) => sum + v.stock, 0) : stock,
      lowStock, images: list(raw.images), tags: list(raw.tags), status: statusText as CleanRow["status"], variants,
    })
  })
  return { clean, errors }
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdmin(ROLES)
  if (response) return response
  try {
    const body = await request.json()
    const rows = Array.isArray(body.rows) ? body.rows as Row[] : []
    const dryRun = body.dryRun !== false
    const result = validate(rows)
    if (result.clean.length !== rows.length && result.errors.length === 0) result.errors.push({ row: 0, message: "Some rows could not be validated." })
    const existingSkus = await prisma.product.findMany({ where: { sku: { in: result.clean.map(r => r.sku) } }, select: { sku: true } })
    const existingSlugs = await prisma.product.findMany({ where: { slug: { in: result.clean.map(r => r.slug) } }, select: { slug: true } })
    const skuSet = new Set(existingSkus.map(p => p.sku)), slugSet = new Set(existingSlugs.map(p => p.slug))
    for (const item of result.clean) {
      if (skuSet.has(item.sku)) result.errors.push({ row: item.row, message: `SKU "${item.sku}" already exists.` })
      if (slugSet.has(item.slug)) result.errors.push({ row: item.row, message: `Slug "${item.slug}" already exists.` })
    }
    if (result.errors.length || dryRun) return NextResponse.json({
      dryRun, valid: result.clean.length, total: rows.length, errors: result.errors,
      message: result.errors.length ? "Fix the listed rows before importing." : dryRun ? "Validation passed. No database changes have been made." : "Ready to import.",
    }, { status: result.errors.length ? 422 : 200 })
    const created = await prisma.$transaction(async tx => {
      let count = 0
      for (const item of result.clean) {
        await tx.product.create({ data: {
          name: item.name, slug: item.slug, sku: item.sku, category: item.category, description: item.description,
          subcategory: item.subcategory, collection: item.collection, gender: item.gender, type: item.type, fabric: item.fabric,
          price: item.price, salePrice: item.salePrice, stock: item.stock, lowStock: item.lowStock, images: item.images,
          tags: item.tags, status: item.status,
          variants: item.variants.length ? { create: item.variants } : undefined,
        } })
        count++
      }
      return count
    })
    return NextResponse.json({ imported: created, message: `${created} products imported successfully.` })
  } catch (error) {
    console.error("Product CSV import failed:", error)
    return NextResponse.json({ error: "Import failed. No partial batch was saved." }, { status: 500 })
  }
}
