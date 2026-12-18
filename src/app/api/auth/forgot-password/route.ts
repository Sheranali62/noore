import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
    }
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!supabaseUrl || !anonKey) {
      console.error("Password recovery unavailable: Supabase Auth environment settings are missing.")
      return NextResponse.json({ error: "Password recovery is temporarily unavailable. Please try again later." }, { status: 503 })
    }
    const redirectTo = new URL("/reset-password", request.nextUrl.origin).toString()
    const endpoint = new URL("/auth/v1/recover", supabaseUrl)
    endpoint.searchParams.set("redirect_to", redirectTo)
    const response = await fetch(endpoint.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: anonKey },
      body: JSON.stringify({ email }),
      cache: "no-store",
    })
    if (response.status === 429) return NextResponse.json({ error: "Please wait a minute before requesting another reset link." }, { status: 429 })
    if (!response.ok) {
      console.error("Supabase password recovery request failed with status:", response.status)
      return NextResponse.json({ error: "We could not send the reset email right now. Please try again later." }, { status: 503 })
    }
    return NextResponse.json({ message: "If an account exists for that email, a reset link will be sent." })
  } catch (error) {
    console.error("Password recovery request failed:", error)
    return NextResponse.json({ error: "We could not process your request. Please try again." }, { status: 500 })
  }
}