export type MobileHomepageDesign = {
  backgroundColor: string
  textColor: string
  accentColor: string
  buttonColor: string
  buttonTextColor: string
  headerColor: string
  headerTextColor: string
  footerColor: string
  footerTextColor: string
  headingFont: "editorial" | "serif" | "sans"
  bodyFont: "sans" | "serif"
  headingSize: "compact" | "balanced" | "large"
  textAlign: "left" | "center"
  heroImage: string
}

export type PageDesign = Partial<{ backgroundColor: string; textColor: string; accentColor: string; buttonColor: string; buttonTextColor: string; surfaceColor: string; mutedTextColor: string; borderColor: string }>

export type HomepageDesign = {
  pageDesigns: Record<string, PageDesign>
  mobileDesign: MobileHomepageDesign
  backgroundColor: string
  textColor: string
  accentColor: string
  buttonColor: string
  buttonTextColor: string
  surfaceColor: string
  mutedTextColor: string
  borderColor: string
  headerColor: string
  headerTextColor: string
  footerColor: string
  footerTextColor: string
  announcementColor: string
  announcementTextColor: string
  bodyFont: "sans" | "serif"
  announcementMessage: string
  footerDescription: string
  headingFont: "editorial" | "serif" | "sans"
  heroEyebrow: string
  heroKicker: string
  heroHeading: string
  heroDescription: string
  primaryButtonText: string
  primaryButtonUrl: string
  secondaryButtonText: string
  secondaryButtonUrl: string
  collectionsEyebrow: string
  collectionsHeading: string
  favouritesEyebrow: string
  favouritesHeading: string
  categoriesEyebrow: string
  categoriesHeading: string
  arrivalsEyebrow: string
  arrivalsHeading: string
  luxuryEyebrow: string
  luxuryHeading: string
  luxuryDescription: string
  luxuryButtonText: string
  luxuryButtonUrl: string
  limitedEyebrow: string
  limitedHeading: string
  limitedDescription: string
  saleEyebrow: string
  saleHeading: string
  saleDescription: string
  storiesEyebrow: string
  storiesHeading: string
  journalEyebrow: string
  journalHeading: string
  brandEyebrow: string
  brandHeading: string
  brandDescription: string
  brandButtonText: string
  brandButtonUrl: string
  newsletterEyebrow: string
  newsletterHeading: string
  newsletterDescription: string
  newsletterButtonText: string
  newsletterButtonUrl: string
}
export const DEFAULT_MOBILE_HOMEPAGE_DESIGN: MobileHomepageDesign = {
  backgroundColor: "#535F4C",
  textColor: "#F5F0E7",
  accentColor: "#D4A07D",
  buttonColor: "#D4A07D",
  buttonTextColor: "#535F4C",
  headerColor: "#535F4C",
  headerTextColor: "#F5F0E7",
  footerColor: "#535F4C",
  footerTextColor: "#F7F6F2",
  headingFont: "editorial",
  bodyFont: "sans",
  headingSize: "balanced",
  textAlign: "left",
  heroImage: "",
}

export const DEFAULT_HOMEPAGE_DESIGN: HomepageDesign = {
  pageDesigns: {},
  mobileDesign: DEFAULT_MOBILE_HOMEPAGE_DESIGN,
  backgroundColor: "#F7F6F2",
  textColor: "#30352E",
  accentColor: "#535F4C",
  buttonColor: "#535F4C",
  buttonTextColor: "#FFFFFF",
  surfaceColor: "#FFFFFF",
  mutedTextColor: "#77786F",
  borderColor: "#DEDCD3",
  headerColor: "#F7F6F2",
  headerTextColor: "#30352E",
  footerColor: "#535F4C",
  footerTextColor: "#F7F6F2",
  announcementColor: "#535F4C",
  announcementTextColor: "#FFFFFF",
  bodyFont: "sans",
  announcementMessage: "FREE SHIPPING ON ORDERS ABOVE PKR 5,000",
  footerDescription: "Thoughtful style, considered details and modern essentials. Discover the NOORÉ edit and find pieces made to feel like your own.",
  headingFont: "editorial",
  heroEyebrow: "NOORÉ — New Season",
  heroKicker: "A world of considered style",
  heroHeading: "Wear your own light.",
  heroDescription: "Discover the NOORÉ collection: modern fashion, thoughtful details and timeless pieces for every version of you.",
  primaryButtonText: "Discover NOORÉ",
  primaryButtonUrl: "/products",
  secondaryButtonText: "The Luxury Edit",
  secondaryButtonUrl: "/products?category=Luxury",
  collectionsEyebrow: "The NOORÉ collections",
  collectionsHeading: "Shop by world",
  favouritesEyebrow: "Customer favourites",
  favouritesHeading: "The pieces they love",
  categoriesEyebrow: "Discover",
  categoriesHeading: "Shop by category",
  arrivalsEyebrow: "Fresh from NOORÉ",
  arrivalsHeading: "New arrivals",
  luxuryEyebrow: "The luxury edit",
  luxuryHeading: "For evenings that deserve more.",
  luxuryDescription: "A refined selection of elevated pieces, occasion silhouettes and considered details designed to make an entrance without asking for attention.",
  luxuryButtonText: "Explore the luxury edit",
  luxuryButtonUrl: "/collections",
  limitedEyebrow: "Limited quantities",
  limitedHeading: "Almost gone",
  limitedDescription: "The pieces customers are reaching for now.",
  saleEyebrow: "The price edit",
  saleHeading: "Selected on sale",
  saleDescription: "A considered selection, available while it lasts.",
  storiesEyebrow: "Curated stories",
  storiesHeading: "The collections",
  journalEyebrow: "From the journal",
  journalHeading: "The NOORÉ journal",
  brandEyebrow: "Our point of view",
  brandHeading: "A little more you. A little more NOORÉ.",
  brandDescription: "We bring together heritage, modern silhouettes and thoughtful details to create pieces that feel relevant today and beautiful for years to come.",
  brandButtonText: "Discover NOORÉ",
  brandButtonUrl: "/products",
  newsletterEyebrow: "Stay in the know",
  newsletterHeading: "A little more NOORÉ.",
  newsletterDescription: "Be first to discover new collections, exclusive edits and private offers.",
  newsletterButtonText: "Explore the collection",
  newsletterButtonUrl: "/products",
}
const hex = /^#[0-9a-fA-F]{6}$/
export function normalizeHomepageDesign(input: unknown): HomepageDesign {
  const value = input && typeof input === "object" ? input as Record<string, unknown> : {}
  const result = { ...DEFAULT_HOMEPAGE_DESIGN, mobileDesign: { ...DEFAULT_MOBILE_HOMEPAGE_DESIGN } }
  const mobile = value.mobileDesign && typeof value.mobileDesign === "object" && !Array.isArray(value.mobileDesign)
    ? value.mobileDesign as Record<string, unknown> : {}
  for (const key of Object.keys(DEFAULT_MOBILE_HOMEPAGE_DESIGN) as (keyof MobileHomepageDesign)[]) {
    const candidate = mobile[key]
    if (typeof candidate !== "string") continue
    if (["backgroundColor", "textColor", "accentColor", "buttonColor", "buttonTextColor", "headerColor", "headerTextColor", "footerColor", "footerTextColor"].includes(key)) {
      if (hex.test(candidate)) result.mobileDesign[key] = candidate as never
    } else if (key === "headingFont" && ["editorial", "serif", "sans"].includes(candidate)) result.mobileDesign.headingFont = candidate as MobileHomepageDesign["headingFont"]
    else if (key === "bodyFont" && ["sans", "serif"].includes(candidate)) result.mobileDesign.bodyFont = candidate as MobileHomepageDesign["bodyFont"]
    else if (key === "headingSize" && ["compact", "balanced", "large"].includes(candidate)) result.mobileDesign.headingSize = candidate as MobileHomepageDesign["headingSize"]
    else if (key === "textAlign" && ["left", "center"].includes(candidate)) result.mobileDesign.textAlign = candidate as MobileHomepageDesign["textAlign"]
    else if (key === "heroImage" && candidate.length <= 1000 && (!candidate || (candidate.startsWith("/") && !candidate.startsWith("//")) || candidate.toLowerCase().startsWith("https://"))) result.mobileDesign.heroImage = candidate
  }
  for (const key of Object.keys(DEFAULT_HOMEPAGE_DESIGN).filter(key => key !== "mobileDesign") as (keyof Omit<HomepageDesign, "mobileDesign">)[]) {
    const candidate = value[key]
    if (typeof candidate === "string" && candidate.trim()) {
      if (["backgroundColor", "textColor", "accentColor", "buttonColor", "buttonTextColor", "surfaceColor", "mutedTextColor", "borderColor", "headerColor", "headerTextColor", "footerColor", "footerTextColor", "announcementColor", "announcementTextColor"].includes(key)) {
        if (hex.test(candidate)) (result as any)[key] = candidate
      } else if (key === "headingFont") {
        if (["editorial", "serif", "sans"].includes(candidate)) result.headingFont = candidate as HomepageDesign["headingFont"]
      } else if (key === "bodyFont") { if (["sans", "serif"].includes(candidate)) result.bodyFont = candidate as HomepageDesign["bodyFont"]
      } else if (key.endsWith("Url")) {
        const url = candidate.trim()
        if (url.length <= 180 && ((url.startsWith("/") && !url.startsWith("//")) || url.toLowerCase().startsWith("https://"))) (result as any)[key] = url
      } else if (candidate.length <= 500) (result as any)[key] = candidate.trim()
    }
  }
  const pageDesigns = value.pageDesigns && typeof value.pageDesigns === "object" && !Array.isArray(value.pageDesigns) ? value.pageDesigns as Record<string, unknown> : {}
  const allowedPages = ["shop", "collections", "product", "cart", "account", "contact", "about", "information"]
  const allowedColors = ["backgroundColor", "textColor", "accentColor", "buttonColor", "buttonTextColor", "surfaceColor", "mutedTextColor", "borderColor"] as const
  for (const page of allowedPages) {
    const raw = pageDesigns[page]
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue
    const clean: Record<string, string> = {}
    for (const key of allowedColors) {
      const candidate = (raw as Record<string, unknown>)[key]
      if (typeof candidate === "string" && hex.test(candidate)) clean[key] = candidate
    }
    if (Object.keys(clean).length) result.pageDesigns[page] = clean
  }
  return result
}
