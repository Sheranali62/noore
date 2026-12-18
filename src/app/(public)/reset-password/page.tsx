"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

function ResetPasswordForm() {
  const searchParams = useSearchParams()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [accessToken, setAccessToken] = useState("")
  const [tokenHash, setTokenHash] = useState("")
  const [ready, setReady] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""))
    const token = hash.get("access_token")
    const recoveryType = hash.get("type")
    const queryTokenHash = searchParams.get("token_hash")
    const queryType = searchParams.get("type")
    if (queryTokenHash && queryType === "recovery") {
      setTokenHash(queryTokenHash)
      setReady(true)
    } else if (token && recoveryType === "recovery") {
      setAccessToken(token)
      setReady(true)
      window.history.replaceState({}, document.title, window.location.pathname)
    } else {
      setError("This reset link is invalid or has expired. Please request a new one.")
      setReady(true)
    }
  }, [searchParams])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    if (password.length < 8) return setError("Use a password with at least 8 characters.")
    if (password !== confirmPassword) return setError("Your passwords do not match.")
    if (!accessToken && !tokenHash) return setError("This reset link is invalid or has expired. Please request a new one.")
    setLoading(true)
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, ...(accessToken ? { access_token: accessToken } : { token_hash: tokenHash }) }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) setError(result.error || "We could not update your password. Please try again.")
      else {
        setSuccess(true)
        setPassword("")
        setConfirmPassword("")
        setAccessToken("")
        setTokenHash("")
        window.history.replaceState({}, document.title, window.location.pathname)
      }
    } catch {
      setError("We could not update your password. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#D8D8CB] bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#535F4C]">NOORÉ PRIVATE ACCESS</p>
          <h1 className="mt-3 font-editorial text-3xl font-semibold text-[#343A30]">{success ? "Password Updated" : "Create a New Password"}</h1>
          <p className="mt-2 text-sm text-secondary">{success ? "Your account is ready for secure sign in." : "Choose a new password for your NOORÉ account."}</p>
        </div>
        {success ? (
          <div role="status" className="text-center">
            <p className="rounded-xl border border-[#535F4C]/20 bg-[#F5F6F0] p-4 text-sm text-[#3F4B39]">Your password has been changed successfully.</p>
            <Link href="/login" className="mt-6 inline-flex w-full items-center justify-center rounded-md bg-[#535F4C] py-3 font-medium text-white transition hover:bg-[#465340]">Continue to Sign In</Link>
          </div>
        ) : (
          <>
            {error && <div role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            {ready && (accessToken || tokenHash) ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-[#343A30]">New password</label>
                  <input id="new-password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-md border border-[#D8D8CB] px-4 py-3 outline-none focus:border-[#535F4C]" placeholder="At least 8 characters" />
                </div>
                <div>
                  <label htmlFor="confirm-password" className="mb-1 block text-sm font-medium text-[#343A30]">Confirm new password</label>
                  <input id="confirm-password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full rounded-md border border-[#D8D8CB] px-4 py-3 outline-none focus:border-[#535F4C]" placeholder="Enter it again" />
                </div>
                <button type="submit" disabled={loading} className="w-full rounded-md bg-[#535F4C] py-3 font-medium text-white transition hover:bg-[#465340] disabled:opacity-50">{loading ? "Updating password…" : "Update Password"}</button>
              </form>
            ) : (
              <Link href="/forgot-password" className="inline-flex w-full items-center justify-center rounded-md bg-[#535F4C] py-3 font-medium text-white transition hover:bg-[#465340]">Request a New Reset Link</Link>
            )}
          </>
        )}
        <p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-[#535F4C] hover:underline">Back to Sign In</Link></p>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#F7F6F2]" />}><ResetPasswordForm /></Suspense>
}