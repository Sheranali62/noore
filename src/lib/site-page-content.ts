import { prisma } from "@/lib/prisma"
import { DEFAULT_PAGE_CONTENT, type PageContentMap, type EditablePage, type PageContent, type PageSection, type SectionLayout } from "@/lib/site-page-content-defaults"
export { DEFAULT_PAGE_CONTENT } from "@/lib/site-page-content-defaults"
export type { EditablePage, PageContent, PageContentMap, PageSection, SectionLayout } from "@/lib/site-page-content-defaults"

const valid = (v: unknown, max=500): v is string => typeof v === "string" && v.trim().length <= max
const safeLink = (value:string) => (value.startsWith("/") && !value.startsWith("//")) || value.toLowerCase().startsWith("https://")
const normalizeSections = (input:unknown):PageSection[] => {
 if(!Array.isArray(input)) return []
 const allowed:SectionLayout[]=["image-left","image-right","image-top","text-only"]
 return input.slice(0,8).map((item,index)=>{
  const row=item&&typeof item==="object"&&!Array.isArray(item)?item as Record<string,unknown>:{}
  const get=(key:string,max=500)=>valid(row[key],max)?String(row[key]).trim():""
  const layout=allowed.includes(row.layout as SectionLayout)?row.layout as SectionLayout:"image-left"
  const rawImage=get("imageUrl",1000)
  const imageUrl=rawImage.toLowerCase().startsWith("https://")?rawImage:""
  const rawUrl=get("buttonUrl",180)
  return {id:get("id",80)||"section-"+(index+1),eyebrow:get("eyebrow",100),title:get("title",180),body:get("body",2500),imageUrl,imageAlt:get("imageAlt",180),layout,buttonText:get("buttonText",80),buttonUrl:safeLink(rawUrl)?rawUrl:""}
 }).filter(section=>section.title||section.body||section.imageUrl||section.eyebrow)
}
export function normalizePageContent(input: unknown): PageContentMap {
 const raw=input && typeof input==="object" ? input as Record<string,unknown> : {}
 const result={...DEFAULT_PAGE_CONTENT}
 for (const key of Object.keys(DEFAULT_PAGE_CONTENT) as EditablePage[]) {
  const candidate=raw[key]
  if (!candidate || typeof candidate!=="object" || Array.isArray(candidate)) continue
  const row=candidate as Record<string,unknown>
  const next={...DEFAULT_PAGE_CONTENT[key]}
  for (const field of ["eyebrow","title","description","secondaryTitle","secondaryDescription","buttonText","buttonUrl"] as (keyof Omit<PageContent,"sections">)[]) {
   const value=row[field]
   if (!valid(value, field==="buttonUrl"?180:field==="description"||field==="secondaryDescription"?2500:500)) continue
   if(field==="buttonUrl") {const url=value.trim();if(safeLink(url))next[field]=url}
   else next[field]=value.trim()
  }
  next.sections=normalizeSections(row.sections)
  result[key]=next
 }
 return result
}
export async function getPageContent(): Promise<PageContentMap> {
 const row=await prisma.setting.findUnique({where:{key:"site_page_content"},select:{value:true}})
 try{return normalizePageContent(row?.value?JSON.parse(row.value):{})}catch{return DEFAULT_PAGE_CONTENT}
}
