import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function registerWithSupabase(request: NextRequest) {
  try {
    const body = await request.json()
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : ""
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    const password = typeof body.password === "string" ? body.password : ""

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required." },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Use a password with at least 8 characters." },
        { status: 400 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Registration is unavailable: Supabase public auth settings are missing.")
      return NextResponse.json(
        { error: "Account registration is temporarily unavailable. Please try again later." },
        { status: 503 }
      )
    }

    const authResponse = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/auth/v1/signup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({
          email,
          password,
          data: { full_name: name, name },
        }),
        cache: "no-store",
      }
    )

    const authResult = await authResponse.json().catch(() => ({}))

    if (!authResponse.ok) {
      if (authResponse.status === 429) {
        return NextResponse.json(
          { error: "Too many attempts. Please wait a few minutes before trying again." },
          { status: 429 }
        )
      }

      if (authResponse.status >= 500) {
        console.error("Supabase signup service returned an error:", authResponse.status)
        return NextResponse.json(
          { error: "Account registration is temporarily unavailable. Please try again later." },
          { status: 503 }
        )
      }

      return NextResponse.json(
        { error: "We couldn't create this account. Check your details or sign in if you already have an account." },
        { status: 400 }
      )
    }

    const authUser = authResult.user ?? authResult
    const authEmail = typeof authUser.email === "string"
      ? authUser.email.trim().toLowerCase()
      : ""
    const isObfuscatedExistingAccount =
      Array.isArray(authUser.identities) && authUser.identities.length === 0

    if (!authUser.id || !authEmail || isObfuscatedExistingAccount) {
      return NextResponse.json(
        {
          message: "If this email can be registered, confirmation instructions will be sent. Check your inbox, or sign in if you already have an account.",
          requiresEmailConfirmation: true,
        },
        { status: 201 }
      )
    }

    // Supabase Auth owns the password. Keep only the customer profile in Prisma.
    // Existing staff roles are deliberately preserved.
    try {
      await prisma.user.upsert({
        where: { email: authEmail },
        update: { name },
        create: {
          email: authEmail,
          name,
          password: null,
          role: "CUSTOMER",
        },
      })
    } catch (profileError) {
      // The credentials sign-in callback also upserts the profile after email
      // confirmation, so a temporary profile-write failure must not strand
      // an otherwise successful Supabase Auth registration.
      console.error("Customer profile creation after signup failed:", profileError)
    }

    const requiresEmailConfirmation = !authResult.access_token

    return NextResponse.json(
      {
        message: requiresEmailConfirmation
          ? "Your account request is ready. Please check your email and confirm your address before signing in."
          : "Your account is ready. You can now sign in.",
        requiresEmailConfirmation,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "We couldn't complete registration. Please try again." },
      { status: 500 }
    )
  }
}
