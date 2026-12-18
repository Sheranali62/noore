import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const password = typeof body.password === "string" ? body.password : ""
    const tokenHash = typeof body.token_hash === "string" ? body.token_hash.trim() : ""
    const accessToken = typeof body.access_token === "string" ? body.access_token.trim() : ""
    if (password.length < 8 || password.length > 128) return NextResponse.json({ error: "Your new password must be between 8 and 128 characters." }, { status: 400 })
    if ((!tokenHash && !accessToken) || (tokenHash && accessToken)) return NextResponse.json({ error: "This reset link is invalid or has expired. Request a new one." }, { status: 400 })
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!supabaseUrl || !anonKey) {
      console.error("Password update unavailable: Supabase Auth environment settings are missing.")
      return NextResponse.json({ error: "Password reset is temporarily unavailable. Please try again later." }, { status: 503 })
    }
    let bearer = accessToken
    if (tokenHash) {
      const verifyResponse = await fetch(new URL("/auth/v1/verify", supabaseUrl).toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: anonKey },
        body: JSON.stringify({ type: "recovery", token_hash: tokenHash }),
        cache: "no-store",
      })
      const verified = await verifyResponse.json().catch(() => ({}))
      if (!verifyResponse.ok || typeof verified.access_token !== "string") return NextResponse.json({ error: "This reset link is invalid or has expired. Request a new one." }, { status: 400 })
      bearer = verified.access_token
    }
    const updateResponse = await fetch(new URL("/auth/v1/user", supabaseUrl).toString(), {
      method: "PUT",
      headers: { "Content-Type": "application/json", apikey: anonKey, Authorization: "Bearer " + bearer },
      body: JSON.stringify({ password }),
      cache: "no-store",
    })
    if (!updateResponse.ok) {
      if (updateResponse.status === 401 || updateResponse.status === 403) return NextResponse.json({ error: "This reset link is invalid or has expired. Request a new one." }, { status: 400 })
      console.error("Supabase password update failed with status:", updateResponse.status)
      return NextResponse.json({ error: "We could not update your password. Please try again." }, { status: 503 })
    }
    return NextResponse.json({ message: "Your password has been updated. You can now sign in." })
  } catch (error) {
    console.error("Password update request failed:", error)
    return NextResponse.json({ error: "We could not update your password. Please try again." }, { status: 500 })
  }
}