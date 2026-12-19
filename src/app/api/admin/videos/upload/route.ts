import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BYTES = 30 * 1024 * 1024
const ALLOWED_TYPES = new Set(["video/mp4", "video/webm"])

export async function POST(request: Request) {
  const auth = await requireAdmin(["SUPER_ADMIN", "ADMIN", "PRODUCT_MANAGER", "CONTENT_MANAGER"])
  if (!auth.session) return auth.response

  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return NextResponse.json({ error: "Video storage is not configured. Add BLOB_READ_WRITE_TOKEN in Vercel." }, { status: 503 })

  try {
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a video to upload." }, { status: 400 })
    if (!ALLOWED_TYPES.has(file.type)) return NextResponse.json({ error: "Use MP4 (H.264) or WebM video." }, { status: 415 })
    if (file.size < 1 || file.size > MAX_BYTES) return NextResponse.json({ error: "Video must be 30 MB or smaller." }, { status: 413 })

    const extension = file.type === "video/mp4" ? "mp4" : "webm"
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(-80)
    const pathname = `noore/storefront/video/${Date.now()}-${crypto.randomUUID()}-${safeName || `campaign.${extension}`}`
    const uploaded = await fetch(`https://blob.vercel-storage.com/${pathname}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "x-api-version": "7",
        "x-content-type": file.type,
        "x-allow-overwrite": "false",
      },
      body: await file.arrayBuffer(),
      cache: "no-store",
    })
    const result = await uploaded.json().catch(() => null)
    if (!uploaded.ok || !result?.url) {
      console.error("NOORE video upload rejected", uploaded.status)
      return NextResponse.json({ error: "Video upload failed. Please try again." }, { status: 502 })
    }
    return NextResponse.json({ url: result.url, pathname: result.pathname })
  } catch (error) {
    console.error("NOORE video upload failed", error)
    return NextResponse.json({ error: "Unable to upload this video." }, { status: 500 })
  }
}
