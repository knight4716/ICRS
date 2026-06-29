import { ChevronUp } from "lucide-react"
import { BrandLogo } from "@/components/brand-logo"
import { FOOTER_LINKS } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6 px-6 py-7 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
          <BrandLogo subTextClassName="text-teal" />
          <p className="text-sm text-navy-foreground/70">浙江沿海旅游地海水视觉清澈度遥感监测与可视化分析系统</p>
        </div>

        <nav className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-navy-foreground/80">
          {FOOTER_LINKS.map((link, i) => (
            <span key={link} className="flex items-center gap-3">
              <a
                href={link === "联系我们" ? "mailto:878096085@qq.com" : "#"}
                className="transition-colors hover:text-navy-foreground"
              >
                {link}
              </a>
              {i < FOOTER_LINKS.length - 1 && <span className="text-navy-foreground/30">|</span>}
            </span>
          ))}
        </nav>

        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-navy-foreground/55">© 2026 Clear Coast Zhejiang. All Rights Reserved.</p>
          <a
            href="#top"
            aria-label="回到顶部"
            className="grid size-9 place-items-center rounded-full border border-navy-foreground/30 text-navy-foreground/80 transition-colors hover:bg-navy-foreground/10"
          >
            <ChevronUp className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  )
}
