"use client"

import { useRef, useState } from "react"

export default function VideoUploadField({value,onChange,label}:{value:string;onChange:(url:string)=>void;label:string}){
 const input=useRef<HTMLInputElement>(null)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState("")
 const upload=async(file?:File)=>{
  if(!file)return
  if(!["video/mp4","video/webm"].includes(file.type)){setError("Please choose an MP4 or WebM video.");return}
  if(file.size>30*1024*1024){setError("Video must be 30 MB or smaller. Compress it before uploading.");return}
  setBusy(true);setError("")
  try{
   const body=new FormData();body.set("file",file)
   const response=await fetch("/api/admin/videos/upload",{method:"POST",body})
   const data=await response.json()
   if(!response.ok)throw new Error(data.error||"Upload failed.")
   onChange(data.url)
  }catch(reason){setError(reason instanceof Error?reason.message:"Unable to upload video.")}
  finally{setBusy(false);if(input.current)input.current.value=""}
 }
 return <div className="space-y-2">
  <label className="block text-sm text-white/80">{label}</label>
  <input value={value} onChange={e=>onChange(e.target.value)} placeholder="Paste video URL or upload a file" className="w-full rounded-xl border border-[#d6ae72]/20 bg-[#171715] px-4 py-3 text-sm text-white outline-none focus:border-[#d6ae72]"/>
  <div className="flex flex-wrap items-center gap-3">
   <input ref={input} type="file" accept="video/mp4,video/webm" className="sr-only" onChange={e=>upload(e.target.files?.[0])}/>
   <button type="button" onClick={()=>input.current?.click()} disabled={busy} className="rounded-lg border border-[#d6ae72]/30 px-4 py-2 text-xs font-semibold text-[#e8c98e] disabled:opacity-50">{busy?"Uploading…":"Upload video"}</button>
   <span className="text-[11px] text-white/55">MP4 / WebM · max 30 MB · muted autoplay</span>
  </div>
  {value&&<div className="overflow-hidden rounded-lg border border-[#d6ae72]/20 bg-black"><video src={value} controls muted playsInline preload="metadata" className="max-h-56 w-full"/></div>}
  {error&&<p role="alert" className="text-xs text-red-400">{error}</p>}
 </div>
}
