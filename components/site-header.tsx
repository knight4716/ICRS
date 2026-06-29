"use client"

import { useEffect, useState } from "react"
import { Menu } from "lucide-react"
import { NAV_ITEMS } from "@/lib/site"
import { BrandLogo } from "@/components/brand-logo"
import { cn } from "@/lib/utils"

const IDS = NAV_ITEMS.map((i) => i.id)

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string>("overview")

  useEffect(() => {
    const handler = () => {
      const probe = window.innerHeight * 0.3
      let current = IDS[0]
      for (const id of IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= probe) current = id
      }
      setActive(current)
    }
    handler()
    window.addEventListener("scroll", handler, { passive: true })
    window.addEventListener("resize", handler)
    return () => {
      window.removeEventListener("scroll", handler)
      window.removeEventListener("resize", handler)
    }
  }, [])

  const dark = active === "overview"

  const go = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth" })
    setOpen(false)
  }

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        dark
          ? "bg-navy/30 text-navy-foreground backdrop-blur-sm"
          : "border-b border-border/60 bg-background/85 text-foreground backdrop-blur",
      )}
    >
      <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <button type="button" onClick={() => go("overview")} aria-label="返回顶部">
          <BrandLogo subTextClassName={dark ? "text-teal/90" : "text-teal"} />
        </button>

        <nav className="hidden items-center gap-4 lg:flex xl:gap-5">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={cn(
                  "group flex w-[104px] flex-col items-center text-center transition-opacity",
                  isActive ? "opacity-100" : "opacity-65 hover:opacity-100",
                )}
              >
                <span className="text-sm font-medium leading-tight">{item.zh}</span>
                <span className="mt-0.5 text-[9px] leading-tight tracking-[0.1em] opacity-70">{item.en}</span>
                <span
                  className={cn(
                    "mt-1 h-0.5 w-6 rounded-full transition-all",
                    isActive ? "bg-teal" : "w-0 bg-transparent group-hover:w-4 group-hover:bg-current/40",
                  )}
                />
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-1 text-sm font-medium lg:flex">
            <span>中</span>
            <span className="opacity-40">/</span>
            <span className="opacity-60">EN</span>
          </div>
          <button
            type="button"
            aria-label="菜单"
            onClick={() => setOpen((v) => !v)}
            className="rounded-md p-1 transition-opacity hover:opacity-70"
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border/40 bg-background text-foreground lg:hidden">
          <nav className="mx-auto flex max-w-[1600px] flex-col px-6 py-3">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={cn(
                  "flex items-baseline justify-between gap-4 border-b border-border/40 py-3 text-left last:border-0",
                  active === item.id && "text-teal",
                )}
              >
                <span className="text-sm font-medium">{item.zh}</span>
                <span className="text-right text-[10px] tracking-[0.1em] text-muted-foreground">{item.en}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
