"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, FileSpreadsheet, Upload, AlertTriangle } from "lucide-react"

type Result = { dryRun?: boolean; valid?: number; total?: number; imported?: number; errors?: { row: number; message: string }[]; message?: string; error?: string }
const HEADERS = ["name","sku","category","price","stock","slug","description","subcategory","collection","gender","type","fabric","salePrice","lowStock","images","tags","status","variants"]
function parseCsv(text: string) {
  const lines: string[][] = []
  let row: string[] = [], cell = "", quoted = false
  for (let i=0;i<text.length;i++) {
    const ch=text[i]
    if (ch === '"' && quoted && text[i+1] === '"') { cell += '"'; i++ }
    else if (ch === '"') quoted = !quoted
    else if (ch === "," && !quoted) { row.push(cell); cell="" }
    else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i+1] === "\n") i++
      row.push(cell); if (row.some(v => v.trim())) lines.push(row); row=[]; cell=""
    } else cell += ch
  }
  row.push(cell); if (row.some(v => v.trim())) lines.push(row)
  if (!lines.length) return []
  const headers=lines[0].map(v=>v.trim().replace(/^\uFEFF/,"").toLowerCase())
  return lines.slice(1).map(values => Object.fromEntries(headers.map((h,i)=>[h,values[i] ?? ""])))
}
export default function ProductImportPage() {
  const [rows,setRows]=useState<Record<string,string>[]>([])
  const [fileName,setFileName]=useState("")
  const [busy,setBusy]=useState(false)
  const [result,setResult]=useState<Result|null>(null)
  const [error,setError]=useState("")
  async function choose(file?: File) {
    if (!file) return
    setError(""); setResult(null); setFileName(file.name)
    if (!file.name.toLowerCase().endsWith(".csv")) { setError("Please choose a CSV file."); return }
    const parsed=parseCsv(await file.text())
    const missing=HEADERS.slice(0,5).filter(h=>!Object.keys(parsed[0]||{}).includes(h))
    if (!parsed.length || missing.length) { setError("CSV needs these required columns: name, sku, category, price, stock."); return }
    setRows(parsed)
  }
  async function validate() {
    setBusy(true); setError(""); setResult(null)
    try {
      const response=await fetch("/api/admin/products/import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rows,dryRun:true})})
      const data=await response.json(); setResult(data)
    } catch { setError("Could not validate this file. Please try again.") } finally { setBusy(false) }
  }
  async function importProducts() {
    if (!result || result.errors?.length) return
    setBusy(true); setError("")
    try {
      const response=await fetch("/api/admin/products/import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rows,dryRun:false})})
      const data=await response.json(); setResult(data)
      if (!response.ok) setError(data.error || data.message || "Import failed.")
      if (response.ok) setRows([])
    } catch { setError("Import could not be completed. Please retry after checking the product list.") } finally { setBusy(false) }
  }
  function downloadTemplate() {
    const sample=["NOORE Product Name","NOORE-SKU-001","Women","4500","10","","Product description","","New Arrivals","Women","Unstitched","Lawn","","5","https://example.com/image.jpg","summer|new","DRAFT",""]
    const csv=[HEADERS,sample].map(r=>r.map(v=>'"'+v.replaceAll('"','""')+'"').join(",")).join("\r\n")
    const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}))
    const a=document.createElement("a");a.href=url;a.download="noore-product-import-template.csv";a.click();URL.revokeObjectURL(url)
  }
  return <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 text-white sm:px-6">
    <Link href="/admin/products" className="inline-flex items-center gap-2 text-xs text-white/55 hover:text-[#e8c98e]"><ArrowLeft className="h-4 w-4"/> Back to products</Link>
    <header className="rounded-3xl border border-[#d6ae72]/20 bg-gradient-to-br from-[#d6ae72]/10 to-white/[0.025] p-6 sm:p-8">
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.25em] text-[#d6ae72]"><FileSpreadsheet className="h-4 w-4"/> Catalog tools</div>
      <h1 className="mt-3 text-3xl font-medium">Bulk product import</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-white/50">Prepare your real NOORÉ catalogue in a spreadsheet, validate every row, then import the complete batch safely.</p>
      <button onClick={downloadTemplate} className="mt-5 rounded-full border border-[#d6ae72]/40 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#e8c98e]">Download CSV template</button>
    </header>
    <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-6">
      <h2 className="text-lg font-medium">1. Select your CSV file</h2>
      <p className="mt-1 text-xs text-white/45">Required: name, sku, category, price, stock. Optional columns are included in the template.</p>
      <label className="mt-5 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#d6ae72]/35 bg-black/20 p-5 text-center hover:bg-[#d6ae72]/[.04]">
        <Upload className="h-7 w-7 text-[#d6ae72]"/>
        <span className="mt-3 text-sm font-medium">{fileName || "Choose CSV file"}</span>
        <span className="mt-1 text-xs text-white/35">Up to 200 products per import</span>
        <input type="file" accept=".csv,text/csv" className="sr-only" onChange={e=>choose(e.target.files?.[0])}/>
      </label>
      {rows.length>0 && <p className="mt-3 text-xs text-emerald-300">{rows.length} product rows loaded.</p>}
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      <button disabled={!rows.length||busy} onClick={validate} className="mt-5 rounded-full bg-[#d6ae72] px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-black disabled:opacity-40">{busy?"Please wait…":"2. Validate file"}</button>
    </section>
    {result && <section className="rounded-2xl border border-white/10 bg-white/[0.035] p-6">
      <div className="flex items-center gap-2">{result.errors?.length?<AlertTriangle className="h-5 w-5 text-amber-300"/>:<CheckCircle2 className="h-5 w-5 text-emerald-300"/>}<h2 className="text-lg font-medium">Validation result</h2></div>
      <p className="mt-2 text-sm text-white/60">{result.message}</p>
      {result.valid!==undefined && <p className="mt-3 text-sm">Valid rows: <strong>{result.valid}</strong> / {result.total}</p>}
      {!!result.errors?.length && <ul className="mt-4 max-h-64 space-y-2 overflow-auto text-xs text-red-200">{result.errors.map((item,i)=><li key={i}>Row {item.row}: {item.message}</li>)}</ul>}
      {result.imported!==undefined && <p className="mt-3 text-sm text-emerald-300">{result.imported} products imported.</p>}
      {result.dryRun && !result.errors?.length && <button disabled={busy} onClick={importProducts} className="mt-5 rounded-full bg-[#d6ae72] px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-black disabled:opacity-40">{busy?"Importing…":"3. Import products"}</button>}
    </section>}
    <section className="rounded-2xl border border-white/10 p-5 text-xs leading-6 text-white/45">
      <strong className="text-white/75">Important:</strong> Import never invents products or prices. Existing product SKUs and slugs are rejected rather than overwritten. Images and tags are separated with a vertical bar (|). Variants can be supplied as a JSON array in the variants column. All rows are validated first and the write is one database transaction; no database changes happen during validation.
    </section>
  </main>
}
