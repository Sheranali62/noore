"use client"
import { useEffect,useState } from "react"
import Link from "next/link"
import ImageUploadField from "@/components/admin/image-upload-field"
import { DEFAULT_PAGE_CONTENT, type EditablePage, type PageContentMap, type PageSection } from "@/lib/site-page-content-defaults"

const labels:Record<EditablePage,string>={women:"Women",men:"Men",kids:"Kids",collections:"Collections",about:"About NOORÉ",journal:"Journal",contact:"Contact & help",shipping:"Shipping information",returns:"Returns & exchanges",privacy:"Privacy policy",terms:"Terms & conditions"}
const keys: (keyof Omit<PageContentMap["women"],"sections">)[]=["eyebrow","title","description","secondaryTitle","secondaryDescription","buttonText","buttonUrl"]
const names:Record<string,string>={eyebrow:"Small label",title:"Main page heading",description:"Main description",secondaryTitle:"Feature section heading",secondaryDescription:"Feature section description",buttonText:"Button text",buttonUrl:"Button link"}
const blankSection=():PageSection=>({id:"section-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),eyebrow:"",title:"New section",body:"",imageUrl:"",imageAlt:"",layout:"image-left",buttonText:"",buttonUrl:""})
export default function PageContentEditor(){
 const [pages,setPages]=useState<PageContentMap>(DEFAULT_PAGE_CONTENT)
 const [saved,setSaved]=useState<PageContentMap>(DEFAULT_PAGE_CONTENT)
 const [selected,setSelected]=useState<EditablePage>("women")
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false)
 const [error,setError]=useState(""),[message,setMessage]=useState("")
 useEffect(()=>{let live=true;fetch("/api/admin/site-page-content",{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load page content");if(live){setPages(d.pages);setSaved(d.pages)}}).catch(e=>live&&setError(e.message)).finally(()=>live&&setLoading(false));return()=>{live=false}},[])
 const update=(field:keyof Omit<PageContentMap["women"],"sections">,value:string)=>setPages(old=>({...old,[selected]:{...old[selected],[field]:value}}))
 const updateSection=(id:string,field:keyof PageSection,value:string)=>setPages(old=>({...old,[selected]:{...old[selected],sections:old[selected].sections.map(s=>s.id===id?{...s,[field]:value}:s)}}))
 const addSection=()=>setPages(old=>({...old,[selected]:{...old[selected],sections:[...old[selected].sections,blankSection()]}}))
 const removeSection=(id:string)=>setPages(old=>({...old,[selected]:{...old[selected],sections:old[selected].sections.filter(s=>s.id!==id)}}))
 const moveSection=(index:number,delta:number)=>setPages(old=>{const sections=[...old[selected].sections];const target=index+delta;if(target<0||target>=sections.length)return old;[sections[index],sections[target]]=[sections[target],sections[index]];return {...old,[selected]:{...old[selected],sections}}})
 const changed=JSON.stringify(pages)!==JSON.stringify(saved)
 const save=async()=>{setSaving(true);setError("");setMessage("");try{const r=await fetch("/api/admin/site-page-content",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(pages)});const d=await r.json();if(!r.ok)throw new Error(d.error||"Save failed");setPages(d.pages);setSaved(d.pages);setMessage("Page content and sections saved.")}catch(e){setError(e instanceof Error?e.message:"Save failed")}finally{setSaving(false)}}
 const reset=()=>{setPages(old=>({...old,[selected]:DEFAULT_PAGE_CONTENT[selected]}));setMessage("Default content restored for this page. Save to publish.");setError("")}
 if(loading)return <div className="p-8 text-center text-white/60">Loading page content…</div>
 const previewPath:Record<EditablePage,string>={women:"/women",men:"/men",kids:"/kids",collections:"/collections",about:"/about",journal:"/journal",contact:"/contact",shipping:"/shipping",returns:"/returns",privacy:"/privacy",terms:"/terms"}
 const fieldClass="w-full rounded-xl border border-white/10 bg-[#090909] px-4 py-3 text-sm text-white outline-none focus:border-[#d6ae72]/60"
 return <div className="mx-auto max-w-6xl space-y-6 pb-12 text-white">
  <header><p className="text-[10px] font-semibold uppercase tracking-[.25em] text-[#d6ae72]">NOORÉ / Content Studio</p><h1 className="mt-2 font-editorial text-4xl">Individual page editor</h1><p className="mt-2 text-sm text-white/55">Edit page copy, image-led sections, section order and calls to action. Changes here do not alter products, checkout, customer accounts or orders.</p></header>
  <section className="rounded-2xl border border-white/10 bg-white/[.035] p-5 sm:p-7">
   <label className="block text-[10px] uppercase tracking-[.18em] text-white/50">Choose a page</label>
   <select value={selected} onChange={e=>{setSelected(e.target.value as EditablePage);setMessage("");setError("")}} className="mt-2 w-full max-w-sm rounded-xl border border-white/15 bg-[#111] px-4 py-3 text-sm text-white">{(Object.keys(labels) as EditablePage[]).map(k=><option key={k} value={k}>{labels[k]}</option>)}</select>
   <h2 className="mt-7 text-xs font-bold uppercase tracking-[.18em] text-[#d6ae72]">01 / Page introduction</h2>
   <div className="mt-4 grid gap-5 md:grid-cols-2">
    {keys.map(k=><label key={k} className="block"><span className="mb-2 block text-[10px] font-semibold uppercase tracking-[.15em] text-white/50">{names[k]}</span>{k==="description"||k==="secondaryDescription"?<textarea rows={4} value={pages[selected][k]} onChange={e=>update(k,e.target.value)} className={fieldClass}/>:<input value={pages[selected][k]} onChange={e=>update(k,e.target.value)} className={fieldClass}/>}</label>)}
   </div>
   <div className="mt-6 rounded-xl border border-white/10 bg-black/20 p-5"><p className="text-[9px] uppercase tracking-[.2em] text-[#d6ae72]">Text preview</p><p className="mt-2 text-xs text-white/45">{pages[selected].eyebrow}</p><h2 className="mt-2 font-editorial text-3xl">{pages[selected].title}</h2><p className="mt-2 max-w-2xl whitespace-pre-line text-sm text-white/60">{pages[selected].description}</p><p className="mt-4 font-editorial text-2xl">{pages[selected].secondaryTitle}</p><p className="mt-2 whitespace-pre-line text-sm text-white/60">{pages[selected].secondaryDescription}</p></div>
   <div className="mt-10 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xs font-bold uppercase tracking-[.18em] text-[#d6ae72]">02 / Page sections</h2><p className="mt-1 text-xs text-white/45">Add editorial blocks with photos, text and buttons. You can reorder up to 8 sections.</p></div><button type="button" disabled={pages[selected].sections.length>=8} onClick={addSection} className="rounded-xl border border-[#d6ae72]/50 px-4 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#e4c28e] disabled:opacity-40">+ Add section</button></div>
   <div className="mt-4 space-y-4">
    {pages[selected].sections.length===0&&<div className="rounded-xl border border-dashed border-white/15 p-7 text-center text-sm text-white/40">No custom sections yet. Add a section to build this page with images and content blocks.</div>}
    {pages[selected].sections.map((section,index)=><article key={section.id} className="rounded-2xl border border-white/10 bg-black/20 p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[9px] uppercase tracking-[.2em] text-[#d6ae72]">Section {index+1} of {pages[selected].sections.length}</p><p className="mt-1 text-sm font-semibold">{section.title||"Untitled section"}</p></div><div className="flex gap-2"><button type="button" onClick={()=>moveSection(index,-1)} disabled={index===0} aria-label="Move section up" className="rounded-lg border border-white/15 px-3 py-2 text-xs disabled:opacity-30">↑</button><button type="button" onClick={()=>moveSection(index,1)} disabled={index===pages[selected].sections.length-1} aria-label="Move section down" className="rounded-lg border border-white/15 px-3 py-2 text-xs disabled:opacity-30">↓</button><button type="button" onClick={()=>removeSection(section.id)} className="rounded-lg border border-red-400/30 px-3 py-2 text-xs text-red-300">Remove</button></div></div>
      <div className="grid gap-4 md:grid-cols-2">
       <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Section label</span><input value={section.eyebrow} onChange={e=>updateSection(section.id,"eyebrow",e.target.value)} className={fieldClass}/></label>
       <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Section heading</span><input value={section.title} onChange={e=>updateSection(section.id,"title",e.target.value)} className={fieldClass}/></label>
       <label className="block md:col-span-2"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Section text</span><textarea rows={4} value={section.body} onChange={e=>updateSection(section.id,"body",e.target.value)} className={fieldClass}/></label>
       <div className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Section image</span><ImageUploadField label="Page section image" value={section.imageUrl} onChange={value=>updateSection(section.id,"imageUrl",value)}/></div>
       <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Image description (alt text)</span><input value={section.imageAlt} onChange={e=>updateSection(section.id,"imageAlt",e.target.value)} className={fieldClass}/></label>
       <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Section layout</span><select value={section.layout} onChange={e=>updateSection(section.id,"layout",e.target.value)} className={fieldClass}><option value="image-left">Image left / text right</option><option value="image-right">Text left / image right</option><option value="image-top">Image above text</option><option value="text-only">Text only</option></select></label>
       <label className="block"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Button text</span><input value={section.buttonText} onChange={e=>updateSection(section.id,"buttonText",e.target.value)} className={fieldClass}/></label>
       <label className="block md:col-span-2"><span className="mb-2 block text-[9px] uppercase tracking-[.15em] text-white/45">Button link (site path or HTTPS URL)</span><input value={section.buttonUrl} onChange={e=>updateSection(section.id,"buttonUrl",e.target.value)} placeholder="/products" className={fieldClass}/></label>
      </div>
      {section.imageUrl&&<div className="mt-4 overflow-hidden rounded-xl border border-white/10"><img src={section.imageUrl} alt={section.imageAlt||"Section preview"} className="max-h-64 w-full object-cover" onError={e=>{e.currentTarget.style.display="none"}}/></div>}
    </article>)}
   </div>
   {error&&<p className="mt-5 text-sm text-red-300" role="alert">{error}</p>}{message&&<p className="mt-5 text-sm text-emerald-300" role="status">{message}</p>}
   <div className="mt-7 flex flex-wrap gap-3"><button disabled={saving||!changed} onClick={save} className="rounded-xl bg-[#d6ae72] px-5 py-3 text-xs font-bold uppercase tracking-[.14em] text-[#17110a] disabled:opacity-40">{saving?"Saving…":"Save changes"}</button><button onClick={reset} className="rounded-xl border border-white/15 px-5 py-3 text-xs font-semibold uppercase tracking-[.14em] text-white/70">Restore page defaults</button><Link href={previewPath[selected]} target="_blank" className="rounded-xl border border-[#d6ae72]/40 px-5 py-3 text-xs font-semibold uppercase tracking-[.14em] text-[#e4c28e]">Preview page ↗</Link></div>
   <p className="mt-4 text-[11px] leading-5 text-white/35">Preview deployments are review-only. Saving content is disabled there; publish approved edits from the production admin.</p>
  </section>
 </div>
}
