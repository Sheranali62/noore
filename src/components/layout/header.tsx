"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
  ArrowUpRight,
  Clock3,
  Command,
} from "lucide-react"
import { useCart } from "@/components/cart/cart-context"

const nav = [
  { label: "New Arrivals", href: "/new-in" },
  { label: "Ready to Wear", href: "/products?category=Ready%20to%20Wear" },
  { label: "Unstitched", href: "/products?category=Unstitched" },
  { label: "Formals", href: "/products?category=Formals" },
  { label: "Western Wear", href: "/products?category=Western%20Wear" },
  { label: "Accessories", href: "/products?category=Accessories" },
  { label: "Sale", href: "/sale" },
]

type MenuCategory = {
  id: string
  name: string
  slug: string
  parentId: string | null
  active: boolean
  sortOrder: number
}

type SearchProduct = {
  id: string
  name: string
  slug: string
  price: number
  salePrice: number | null
  images: string[]
  category: string
  collection: string | null
  gender: string | null
  stock: number
  variants: { color: string; size: string; stock: number }[]
}

const popularSearches = [
  "New arrivals",
  "Black",
  "Large",
  "Under PKR 5,000",
  "In stock",
  "Sale",
]

export function Header({ scrolled = false }: { scrolled?: boolean }) {
  const { count, toggleCart } = useCart()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [megaTab, setMegaTab] = useState("women")
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [shortcutLabel, setShortcutLabel] = useState("Ctrl K")
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([])

  const inputRef = useRef<HTMLInputElement>(null)
  const megaCloseTimer = useRef<number | null>(null)

  const cancelMegaClose = () => {
    if (megaCloseTimer.current !== null) {
      window.clearTimeout(megaCloseTimer.current)
      megaCloseTimer.current = null
    }
  }

  const openMega = (tab: string) => {
    cancelMegaClose()
    setMegaTab(tab)
    setMegaOpen(true)
  }

  const scheduleMegaClose = () => {
    cancelMegaClose()
    megaCloseTimer.current = window.setTimeout(() => {
      setMegaOpen(false)
      megaCloseTimer.current = null
    }, 180)
  }

  useEffect(() => {
    return () => {
      if (megaCloseTimer.current !== null) {
        window.clearTimeout(megaCloseTimer.current)
      }
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    fetch("/api/categories", {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (cancelled) return
        const rows = Array.isArray(data)
          ? data
          : Array.isArray(data?.categories)
            ? data.categories
            : []

        setMenuCategories(
          rows
            .filter((item: any) => item && item.id && item.name)
            .map((item: any) => ({
              id: String(item.id),
              name: String(item.name).trim(),
              slug: String(item.slug ?? "").trim(),
              parentId: item.parentId ? String(item.parentId) : null,
              active: item.active !== false,
              sortOrder: Number(item.sortOrder) || 0,
            }))
            .filter((item: MenuCategory) => item.active),
        )
      })
      .catch(() => {
        if (!cancelled) setMenuCategories([])
      })

    return () => {
      cancelled = true
    }
  }, [])

  const menuRoots = useMemo(
    () =>
      menuCategories
        .filter((item) => !item.parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)),
    [menuCategories],
  )

  const getMenuRoot = (name: string) =>
    menuRoots.find((item) => item.name.toLowerCase() === name.toLowerCase())

  const getMenuChildren = (rootName: string) => {
    const root = getMenuRoot(rootName)
    if (!root) return []

    return menuCategories
      .filter((item) => item.parentId === root.id)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
  }

  const categoryHref = (rootName: string, child?: MenuCategory) => {
    const params = new URLSearchParams()
    params.set("category", rootName)
    if (child) params.set("subcategory", child.name)
    return `/products?${params.toString()}`
  }

  useEffect(() => {
    setShortcutLabel(
      /Mac|iPhone|iPad|iPod/i.test(navigator.platform) ? "⌘K" : "Ctrl K"
    )

    try {
      const stored = JSON.parse(
        localStorage.getItem("noore_recent_searches") || "[]"
      )

      if (Array.isArray(stored)) {
        setRecentSearches(
          stored
            .filter((v): v is string => typeof v === "string")
            .slice(0, 5)
        )
      }
    } catch {}
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut =
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"

      if (isShortcut) {
        event.preventDefault()
        setSearchOpen(true)

        window.setTimeout(() => {
          inputRef.current?.focus()
        }, 0)
      }

      if (event.key === "Escape") {
        setSearchOpen(false)
        setMobileOpen(false)
      }

      if (!searchOpen || !results.length) return

      if (event.key === "ArrowDown") {
        event.preventDefault()
        setActiveIndex((index) =>
          Math.min(index + 1, results.length - 1)
        )
      }

      if (event.key === "ArrowUp") {
        event.preventDefault()
        setActiveIndex((index) => Math.max(index - 1, 0))
      }

      if (event.key === "Enter" && activeIndex >= 0) {
        event.preventDefault()

        const product = results[activeIndex]

        saveRecent(query)

        window.location.href = `/product/${product.slug}`
      }
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [searchOpen, results, activeIndex, query])

  useEffect(() => {
    setActiveIndex(-1)
  }, [query])

  useEffect(() => {
    if (!searchOpen) return

    const q = query.trim()

    if (!q) {
      setResults([])
      setLoading(false)
      return
    }

    const controller = new AbortController()

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true)

        const response = await fetch(
          `/api/search?q=${encodeURIComponent(q)}&take=8`,
          {
            signal: controller.signal,
          }
        )

        if (!response.ok) {
          throw new Error("Search failed")
        }

        const data = await response.json()

        setResults(
          Array.isArray(data.products) ? data.products : []
        )

        setActiveIndex(-1)
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setResults([])
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }, 180)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query, searchOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  const saveRecent = (term: string) => {
    const value = term.trim()

    if (!value) return

    const next = [
      value,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== value.toLowerCase()
      ),
    ].slice(0, 5)

    setRecentSearches(next)

    try {
      localStorage.setItem(
        "noore_recent_searches",
        JSON.stringify(next)
      )
    } catch {}
  }

  const submitSearch = (event?: React.FormEvent) => {
    event?.preventDefault()

    const q = query.trim()

    if (!q) return

    saveRecent(q)

    window.location.href = `/search?q=${encodeURIComponent(q)}`
  }

  const chooseSuggestion = (value: string) => {
    setQuery(value)
    saveRecent(value)

    window.location.href = `/search?q=${encodeURIComponent(value)}`
  }

  return (
    <>
      {/* =========================================================
          DESKTOP / MOBILE HEADER
      ========================================================= */}
      <header className={`sticky top-0 z-50 border-b border-[#E9E1D5] text-[#242424] backdrop-blur-xl transition-all duration-300 ${scrolled ? "bg-[#F8F6F1]/[.98] shadow-[0_6px_24px_rgba(36,36,36,.07)]" : "bg-[#F8F6F1]/95"}`}>
        <div className="mx-auto grid h-[68px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6 md:h-[106px] md:grid-rows-[64px_42px] md:px-8">

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className="relative z-[60] col-start-1 row-start-1 grid h-10 w-10 shrink-0 place-items-center justify-self-start border border-[#E9E1D5] bg-transparent text-[#242424] transition hover:bg-[#E9E1D5] md:hidden"
            onClick={() => {
              setMobileOpen(true)
              setMegaOpen(false)
            }}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="noore-mobile-menu"
          >
            <Menu
              className="h-5 w-5"
              strokeWidth={1.8}
            />
          </button>

          {/* LOGO */}
          <Link
            href="/"
            className="col-start-2 row-start-1 justify-self-center font-editorial text-[29px] font-medium tracking-[.18em] text-[#242424] transition hover:text-[#A88A5B] md:text-[34px]"
          >
            NOORÉ
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            className="col-span-3 col-start-1 row-start-2 hidden w-full items-center justify-start gap-3 overflow-x-auto border-t border-[#E9E1D5]/80 px-2 md:flex xl:justify-center xl:gap-5"
            onMouseEnter={cancelMegaClose}
            onMouseLeave={scheduleMegaClose}
          >
            {[
              ["WOMAN", "/products?gender=women", "women"],
              ["MAN", "/products?gender=men", "men"],
              ["KIDS", "/products?gender=kids", "kids"],
              ["FRAGRANCES", "/products?category=Fragrances", "all"],
              ["NEW IN", "/new-in", "all"],
              ["READY TO WEAR", "/products?category=Ready%20to%20Wear", "all"],
              ["UNSTITCHED", "/products?category=Unstitched", "all"],
              ["WEST", "/products?category=Western%20Wear", "all"],
              ["ACCESSORIES", "/products?category=Accessories", "all"],
              ["VIEW ALL", "/products", "all"],
            ].map(([label, href, tab]) => (
              <div key={label} className="relative">
                <Link
                  href={href}
                  className="nav-link inline-flex items-center gap-1 !text-[9px] !font-medium !uppercase !tracking-[.12em] !text-[#242424] transition-colors hover:!text-[#A88A5B]"
                  onMouseEnter={() => openMega(tab)}
                  onFocus={() => openMega(tab)}
                >
                  {label}
                  {["WOMAN", "MAN", "KIDS", "READY TO WEAR", "UNSTITCHED", "WEST", "ACCESSORIES"].includes(label) && <span className="text-[9px]">⌄</span>}
                </Link>
              </div>
            ))}
            <Link href="/sale" className="nav-link !text-[9px] !font-semibold !uppercase !tracking-[.12em] !text-[#8A3D36] transition-colors hover:!text-[#A88A5B]">SALE</Link>
          </nav>

          {/* ACTIONS */}
          <div className="col-start-3 row-start-1 flex items-center justify-self-end gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true)

                window.setTimeout(() => {
                  inputRef.current?.focus()
                }, 0)
              }}
              className="icon-button text-[#55514B] hover:text-[#A88A5B]"
              aria-label="Search"
            >
              <Search className="h-[18px] w-[18px]" />

              <span className="absolute -bottom-0.5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[7px] text-secondary lg:block">
                {shortcutLabel}
              </span>
            </button>

            <Link
              href="/account"
              className="icon-button hidden text-[#55514B] hover:text-[#A88A5B] sm:grid"
              aria-label="Account"
            >
              <UserRound className="h-[18px] w-[18px]" />
            </Link>

            <Link
              href="/wishlist"
              className="icon-button hidden sm:grid"
              aria-label="Wishlist"
            >
              <Heart className="h-[18px] w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={toggleCart}
              className="icon-button relative text-[#55514B] hover:text-[#A88A5B]"
              aria-label={`Shopping bag${
                count ? `, ${count} items` : ""
              }`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />

              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#D4A07D] px-1 text-[9px] font-bold text-[#242424] shadow-sm">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* =========================================================
            SEARCH OVERLAY
        ========================================================= */}
        {searchOpen && (
          <div
            className="fixed inset-0 z-[9998] bg-charcoal/45 backdrop-blur-sm"
            onMouseDown={() => setSearchOpen(false)}
          >
            <div
              className="mx-auto mt-0 w-full max-w-3xl px-3 sm:px-5 md:mt-8"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="overflow-hidden rounded-2xl bg-white shadow-2xl">
                <form
                  onSubmit={submitSearch}
                  className="flex items-center gap-3 border-b border-black/10 px-4 py-3 sm:px-5"
                >
                  <Search className="h-5 w-5 shrink-0 text-secondary" />

                  <input
                    ref={inputRef}
                    autoFocus
                    value={query}
                    onChange={(event) =>
                      setQuery(event.target.value)
                    }
                    placeholder="Try ‘black cotton under 5000’…"
                    className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none"
                    aria-label="Search NOORÉ"
                    aria-controls="noore-search-results"
                    aria-activedescendant={
                      activeIndex >= 0
                        ? `noore-result-${activeIndex}`
                        : undefined
                    }
                  />

                  <kbd className="hidden rounded-md border border-black/10 px-2 py-1 text-[10px] text-secondary sm:block">
                    ESC
                  </kbd>

                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="rounded-full p-2 hover:bg-black/5"
                    aria-label="Close search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>

                <div
                  id="noore-search-results"
                  className="max-h-[70vh] overflow-y-auto p-4 sm:p-5"
                >
                  {!query.trim() ? (
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-secondary">
                          <Command className="h-3 w-3" />
                          Popular searches
                        </div>

                        <p className="mb-2 text-xs text-secondary">
                          Search naturally by product, fabric, color,
                          size or budget.
                        </p>

                        <div className="space-y-1">
                          {popularSearches.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() =>
                                chooseSuggestion(item)
                              }
                              className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm hover:bg-cream"
                            >
                              <span>{item}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-secondary" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-secondary">
                          <Clock3 className="h-3 w-3" />
                          Recent searches
                        </div>

                        {recentSearches.length ? (
                          <div className="space-y-1">
                            {recentSearches.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() =>
                                  chooseSuggestion(item)
                                }
                                className="block w-full rounded-lg px-3 py-3 text-left text-sm hover:bg-cream"
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="px-3 text-sm text-secondary">
                            Your recent searches will appear here.
                          </p>
                        )}
                      </div>
                    </div>
                  ) : loading ? (
                    <div className="py-12 text-center text-sm text-secondary">
                      Searching the NOORÉ collection…
                    </div>
                  ) : results.length ? (
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary">
                          Products
                        </p>

                        <button
                          type="button"
                          onClick={() => submitSearch()}
                          className="text-[10px] font-semibold uppercase tracking-[.15em] underline underline-offset-4"
                        >
                          View all
                        </button>
                      </div>

                      <div className="grid gap-1">
                        {results.map((product, index) => (
                          <Link
                            key={product.id}
                            id={`noore-result-${index}`}
                            href={`/product/${product.slug}`}
                            onClick={() => {
                              saveRecent(query)
                              setSearchOpen(false)
                            }}
                            className={`group flex items-center gap-3 rounded-xl p-2 transition hover:bg-cream ${
                              activeIndex === index
                                ? "bg-cream"
                                : ""
                            }`}
                          >
                            <div className="h-16 w-14 shrink-0 overflow-hidden bg-cream">
                              {product.images?.[0] ? (
                                <img
                                  src={product.images[0]}
                                  alt=""
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                              ) : null}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">
                                {product.name}
                              </p>

                              <p className="mt-1 truncate text-[10px] uppercase tracking-[.12em] text-secondary">
                                {[product.category, product.collection, product.gender].filter(Boolean).join(" · ")}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                {Array.from(new Set(product.variants.map((variant) => variant.color))).slice(0, 3).map((color) => (
                                  <span key={`${product.id}-${color}`} className="rounded-full border border-black/10 px-2 py-0.5 text-[9px] text-secondary">{color}</span>
                                ))}
                                {Array.from(new Set(product.variants.map((variant) => variant.size))).slice(0, 4).map((size) => (
                                  <span key={`${product.id}-${size}`} className="rounded-sm bg-cream px-1.5 py-0.5 text-[9px] text-secondary">{size}</span>
                                ))}
                                {product.stock > 0 ? <span className="text-[9px] font-medium text-emerald-700">In stock</span> : <span className="text-[9px] text-red-600">Out of stock</span>}
                              </div>
                            </div>

                            <div className="text-right text-sm">
                              {product.salePrice != null ? (
                                <>
                                  <span className="block font-medium">
                                    PKR{" "}
                                    {product.salePrice.toLocaleString()}
                                  </span>

                                  <span className="text-xs text-secondary line-through">
                                    PKR{" "}
                                    {product.price.toLocaleString()}
                                  </span>
                                </>
                              ) : (
                                <span>
                                  PKR{" "}
                                  {product.price.toLocaleString()}
                                </span>
                              )}
                            </div>

                            <ArrowUpRight className="mr-1 h-4 w-4 text-secondary" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center">
                      <Search className="mx-auto h-6 w-6 text-secondary" />

                      <p className="mt-3 font-editorial text-2xl">
                        No pieces found
                      </p>

                      <p className="mt-1 text-sm text-secondary">
                        Try a different product, category, fabric or SKU.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================
            PREMIUM DESKTOP MEGA MENU
        ========================================================= */}
        {megaOpen && (
          <div
            className="absolute left-0 right-0 top-full hidden border-t border-black/5 bg-white shadow-[0_24px_60px_rgba(0,0,0,.08)] md:block"
            onMouseEnter={cancelMegaClose}
            onMouseLeave={scheduleMegaClose}
          >
            <div className="mx-auto grid max-w-7xl grid-cols-[180px_1fr_280px] gap-8 px-5 py-8">
              <div className="border-r border-border pr-6">
                <p className="eyebrow">Shop the world</p>
                <div className="mt-4 space-y-1">
                  {[
                    ["all", "Shop All", "/products"],
                    ["women", "Women", "/women"],
                    ["men", "Men", "/men"],
                    ["kids", "Kids", "/kids"],
                    ["collections", "Collections", "/collections"],
                  ].map(([tab, label, href]) => (
                    <Link
                      key={tab}
                      href={href}
                      onMouseEnter={() => setMegaTab(tab)}
                      className={`flex items-center justify-between px-3 py-3 text-sm transition ${megaTab === tab ? "bg-cream font-medium" : "hover:bg-cream"}`}
                    >
                      {label}<ArrowUpRight className="h-3.5 w-3.5 text-secondary" />
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                {megaTab === "all" && (
                  <>
                    <p className="eyebrow">Shop all / categories</p>
                    <div className="mt-5 grid grid-cols-3 gap-x-8 gap-y-3 text-sm">
                      <Link href="/new-in">New In</Link>
                      {menuRoots.map((category) => (
                        <Link key={category.id} href={categoryHref(category.name)}>
                          {category.name}
                        </Link>
                      ))}
                      <Link href="/collections">Collections</Link>
                      <Link href="/sale">Sale</Link>
                      <Link href="/journal">Journal</Link>
                      <Link href="/products">All Products</Link>
                    </div>
                  </>
                )}

                {(megaTab === "women" || megaTab === "men" || megaTab === "kids") && (
                  <>
                    <p className="eyebrow">{megaTab} / categories</p>
                    <div className="mt-5 grid grid-cols-3 gap-x-8 gap-y-3 text-sm">
                      <Link href={`/products?gender=${encodeURIComponent(megaTab === "women" ? "Women" : megaTab === "men" ? "Men" : "Kids")}`}>
                        All {megaTab === "women" ? "Women" : megaTab === "men" ? "Men" : "Kids"}
                      </Link>
                      {getMenuChildren(megaTab).map((category) => (
                        <Link
                          key={category.id}
                          href={categoryHref(megaTab === "women" ? "Women" : megaTab === "men" ? "Men" : "Kids", category)}
                        >
                          {category.name}
                        </Link>
                      ))}
                    </div>
                    {getMenuChildren(megaTab).length === 0 && (
                      <p className="mt-5 text-sm text-secondary">Categories are coming soon.</p>
                    )}
                  </>
                )}

                {megaTab === "collections" && (
                  <>
                    <p className="eyebrow">Collections / stories</p>
                    <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                      <Link href="/collections">The New Edit</Link>
                      <Link href="/products?collection=Festive%202026">Festive 2026</Link>
                      <Link href="/products?collection=Modern%20Classics">Modern Classics</Link>
                      <Link href="/products?category=Luxury">The Evening Edit</Link>
                      <Link href="/products?collection=Lawn">Lawn & Summer</Link>
                      <Link href="/products?collection=Winter">Winter Edit</Link>
                      <Link href="/sale">Sale Edit</Link>
                      <Link href="/new-in">New Season</Link>
                    </div>
                  </>
                )}
              </div>

              <Link href={megaTab === "collections" ? "/collections" : megaTab === "all" ? "/products" : `/${megaTab}`} className="group relative min-h-[190px] overflow-hidden bg-charcoal text-white">
                <img src={megaTab === "women" ? "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900&auto=format&fit=crop" : megaTab === "men" ? "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900&auto=format&fit=crop" : megaTab === "kids" ? "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=900&auto=format&fit=crop" : "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900&auto=format&fit=crop"} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/35" />
                <div className="relative flex h-full min-h-[190px] flex-col justify-end p-5">
                  <p className="text-[9px] uppercase tracking-[.2em] text-white/65">NOORÉ / {megaTab === "all" ? "SHOP ALL" : megaTab}</p>
                  <p className="mt-2 font-editorial text-2xl">Discover the edit.</p>
                  <span className="mt-3 inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.18em]">Explore <ArrowUpRight className="h-3 w-3" /></span>
                </div>
              </Link>
            </div>
          </div>
        )}

      </header>

      {/* =========================================================
          MOBILE MENU
          IMPORTANT: THIS IS OUTSIDE <header>
      ========================================================= */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[9999] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="NOORÉ navigation"
        >
          {/* OVERLAY */}
          <button
            type="button"
            className="absolute inset-0 bg-black/55"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          />

          {/* DRAWER */}
          <aside
            id="noore-mobile-menu"
            className="absolute left-0 top-0 flex h-[100dvh] w-[88%] max-w-sm flex-col overflow-y-auto border-r border-[#E9E1D5]/25 bg-[#F8F6F1] text-[#242424] shadow-2xl"
          >
            {/* DRAWER HEADER */}
            <div className="flex items-center justify-between border-b border-[#E9E1D5]/25 bg-[#E9E1D5] px-5 py-5">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="font-editorial text-2xl font-semibold tracking-tight text-[#A88A5B]"
              >
                NOORÉ
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-10 w-10 place-items-center rounded-full border border-[#E9E1D5]/30 bg-[#242424] text-white"
                aria-label="Close navigation menu"
              >
                <X
                  className="h-5 w-5"
                  strokeWidth={1.8}
                />
              </button>
            </div>

            {/* DRAWER CONTENT */}
            <div className="px-5 pb-10">
              {/* SEARCH */}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  setSearchOpen(true)

                  window.setTimeout(() => {
                    inputRef.current?.focus()
                  }, 100)
                }}
                className="mt-5 flex w-full items-center gap-3 border border-[#E9E1D5]/30 bg-[#F8F6F1] px-4 py-3.5 text-left text-sm text-[#242424]"
              >
                <Search className="h-4 w-4 shrink-0 text-secondary" />

                <span>Search NOORÉ</span>

                <span className="ml-auto text-[10px] text-secondary">
                  {shortcutLabel}
                </span>
              </button>

              {/* NAVIGATION */}
              <nav
                className="mt-7"
                aria-label="Mobile navigation"
              >
                <Link
                  href="/products"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-[#E9E1D5] py-4 text-sm font-medium text-[#242424]"
                >
                  <span>Shop All</span>

                  <ArrowUpRight className="h-4 w-4 text-secondary" />
                </Link>

                {nav.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-[#E9E1D5] py-4 text-sm text-[#55514B]"
                  >
                    <span>{item.label}</span>

                    <ArrowUpRight className="h-4 w-4 text-secondary" />
                  </Link>
                ))}

                <Link
                  href="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-black/10 py-4 text-sm"
                >
                  <span>Account</span>

                  <UserRound className="h-4 w-4 text-secondary" />
                </Link>

                <Link
                  href="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-black/10 py-4 text-sm"
                >
                  <span>Wishlist</span>

                  <Heart className="h-4 w-4 text-secondary" />
                </Link>

                <Link
                  href="/account/orders"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-black/10 py-4 text-sm"
                >
                  <span>My Orders</span>

                  <ArrowUpRight className="h-4 w-4 text-secondary" />
                </Link>

                <Link
                  href="/journal"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between border-b border-black/10 py-4 text-sm"
                >
                  <span>Journal</span>

                  <ArrowUpRight className="h-4 w-4 text-secondary" />
                </Link>
              </nav>

              {/* DYNAMIC PRODUCT CATEGORIES */}
              <section className="mt-8 border-t border-[#E9E1D5] pt-6" aria-label="Shop by category">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A88A5B]">Shop by category</p>
                {menuRoots.length > 0 ? (
                  <div className="mt-4 space-y-5">
                    {menuRoots.map((category) => {
                      const children = getMenuChildren(category.name)
                      return (
                        <div key={category.id}>
                          <Link
                            href={categoryHref(category.name)}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center justify-between py-2 text-sm font-medium text-[#242424]"
                          >
                            <span>{category.name}</span>
                            <ArrowUpRight className="h-4 w-4 text-[#A88A5B]" />
                          </Link>
                          {children.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-2">
                              {children.map((child) => (
                                <Link
                                  key={child.id}
                                  href={categoryHref(category.name, child)}
                                  onClick={() => setMobileOpen(false)}
                                  className="border border-[#E9E1D5] px-3 py-2 text-[11px] text-[#77736D] transition hover:border-[#D8C6A5] hover:text-[#242424]"
                                >
                                  {child.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <Link href="/products" onClick={() => setMobileOpen(false)} className="mt-3 inline-flex text-sm text-[#77736D] underline underline-offset-4">
                    Browse all products
                  </Link>
                )}
              </section>

              {/* HELP */}
              <div className="mt-8 border border-[#E9E1D5]/25 bg-[#E9E1D5] p-5">
                <p className="eyebrow">
                  Need help?
                </p>

                <p className="mt-2 text-sm leading-6 text-secondary">
                  Our team is here for delivery, sizing and order questions.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}