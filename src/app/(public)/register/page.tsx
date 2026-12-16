"use client"

import { useState } from "react"
import Link from "next/link"

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.")
      setLoading(false)
      return
    }

    if (formData.password.length < 8) {
      setError("Use a password with at least 8 characters.")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        setError(data.error || "Registration failed. Please try again.")
        return
      }

      setSuccess(data.message || "Your registration request has been received. Please check your email.")
      setFormData({ name: "", email: "", password: "", confirmPassword: "" })
    } catch {
      setError("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#D8D8CB] p-8 shadow-sm">
        <div className="text-center mb-8">
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#535F4C]">NOORÉ PRIVATE ACCESS</p>
          <h1 className="mt-3 font-editorial text-3xl font-semibold">Create Account</h1>
          <p className="text-secondary text-sm mt-2">Join the NOORÉ community</p>
        </div>

        {error && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {success ? (
          <div role="status" className="rounded-xl border border-[#535F4C]/20 bg-[#F5F6F0] p-5 text-center">
            <p className="font-medium text-[#3F4B39]">Thank you for joining NOORÉ.</p>
            <p className="mt-2 text-sm leading-6 text-[#62685D]">{success}</p>
            <Link href="/login" className="mt-5 inline-flex min-h-11 items-center justify-center bg-[#535F4C] px-6 text-sm font-semibold text-white transition hover:bg-[#465340]">
              Continue to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-name" className="block text-sm font-medium mb-1">Full Name</label>
              <input
                id="register-name"
                type="text"
                required
                autoComplete="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-[#D8D8CB] rounded focus:outline-none focus:border-[#535F4C]"
                placeholder="Your Name"
              />
            </div>

            <div>
              <label htmlFor="register-email" className="block text-sm font-medium mb-1">Email</label>
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-[#D8D8CB] rounded focus:outline-none focus:border-[#535F4C]"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label htmlFor="register-password" className="block text-sm font-medium mb-1">Password</label>
              <input
                id="register-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 border border-[#D8D8CB] rounded focus:outline-none focus:border-[#535F4C]"
                placeholder="At least 8 characters"
              />
            </div>

            <div>
              <label htmlFor="register-confirm-password" className="block text-sm font-medium mb-1">Confirm Password</label>
              <input
                id="register-confirm-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full px-4 py-2 border border-[#D8D8CB] rounded focus:outline-none focus:border-[#535F4C]"
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#535F4C] text-[#F7F6F2] py-3 rounded font-medium hover:bg-[#465340] transition disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm">
          <span className="text-secondary">Already have an account?</span>{" "}
          <Link href="/login" className="text-[#535F4C] font-medium hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
