import Image from "next/image"
import type { LucideIcon } from "lucide-react"

type Bullet = { icon: LucideIcon; zh: string; en?: string }

export function StepCard({
  n,
  zh,
  en,
  image,
  formula,
  turbidity,
  timeseries,
  cwiLegend,
  footerNote,
  bullets,
}: {
  n: number
  zh: string
  en: string
  image?: string
  formula?: boolean
  turbidity?: boolean
  timeseries?: boolean
  cwiLegend?: boolean
  footerNote?: { zh: string; en: string }
  bullets?: readonly Bullet[]
}) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
      <header className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-navy text-xs font-semibold text-navy-foreground">
          {n}
        </span>
        <div>
          <h3 className="text-[15px] font-semibold leading-tight">{zh}</h3>
          <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{en}</p>
        </div>
      </header>

      <div className="relative min-h-[150px] flex-1 overflow-hidden rounded-lg bg-secondary">
        {image && <Image src={image} alt={zh} fill className="object-cover" />}
        {formula && <FormulaArt />}
        {turbidity && <TurbidityArt />}
        {timeseries && <TimeseriesArt />}
        {cwiLegend && (
          <div className="absolute bottom-2 right-2 flex items-center gap-2 rounded-md bg-card/85 px-2 py-1.5 text-[10px] backdrop-blur">
            <span className="text-foreground/70">CWI</span>
            <span className="h-12 w-2 rounded-full bg-gradient-to-b from-[#e07a4a] via-[#c9d27a] to-[#1b3b6f]" />
            <span className="flex h-12 flex-col justify-between text-foreground/60">
              <span>高</span>
              <span>低</span>
            </span>
          </div>
        )}
      </div>

      {bullets && (
        <ul className="flex flex-col gap-3">
          {bullets.map((b) => (
            <li key={b.zh} className="flex items-start gap-2.5">
              <b.icon className="mt-0.5 size-4 shrink-0 text-teal" />
              <span className="leading-tight">
                <span className="block text-[13px] text-foreground">{b.zh}</span>
                {b.en && <span className="block text-[11px] text-muted-foreground">{b.en}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}

      {footerNote && (
        <div className="leading-snug">
          <p className="text-[12px] text-foreground">{footerNote.zh}</p>
          <p className="text-[11px] text-muted-foreground">{footerNote.en}</p>
        </div>
      )}
    </article>
  )
}

function FormulaArt() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card px-3 text-center">
      <div className="text-[11px] leading-tight text-muted-foreground">
        基于红光与绿光反射率构建浊度敏感指数
        <br />
        NDTI Turbidity Proxy from Red and Green Reflectance
      </div>
      <div className="flex items-center gap-2 font-serif text-base">
        <span className="italic">NDTI</span>
        <span>=</span>
        <span className="flex flex-col items-center">
          <span className="px-2 pb-0.5">
            R<sub>red</sub> - R<sub>green</sub>
          </span>
          <span className="h-px w-full bg-foreground" />
          <span className="px-2 pt-0.5">
            R<sub>red</sub> + R<sub>green</sub>
          </span>
        </span>
      </div>
      <div className="text-[10px] leading-relaxed text-muted-foreground">
        清水对红光吸收强、本底反射低；悬浮颗粒物增加会增强红光后向散射，使红光反射相对增强、绿光反射相对降低，NDTI随之升高。
      </div>
      <div className="rounded-full border border-teal/35 bg-teal/10 px-3 py-1 font-mono text-[11px] text-teal">
        NDTI↑ → 浊度↑
      </div>
    </div>
  )
}

function TurbidityArt() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#244f58] via-[#6d7549] to-[#d8c98a] px-3 text-center">
      <div className="font-serif text-base text-white drop-shadow">
        浊度代理 = <span className="italic">NDTI</span> 或 R<sub>red</sub>
      </div>
      <div className="rounded-md bg-black/25 px-3 py-2 font-serif text-[13px] leading-relaxed text-white shadow-sm">
        CWI = 100 ×
        <span className="mx-1 inline-flex flex-col align-middle">
          <span className="border-b border-white px-1 pb-0.5">T<sub>max</sub> - T</span>
          <span className="px-1 pt-0.5">T<sub>max</sub> - T<sub>min</sub></span>
        </span>
      </div>
      <div className="text-[10px] leading-relaxed text-white/85">
        T为当前浊度代理值；输出为0–100分，分数越高，水体越清澈。
      </div>
      <div className="rounded-full border border-white/35 bg-black/20 px-3 py-1 font-mono text-[11px] text-white">
        浊度代理↑ → CWI↓
      </div>
      <div className="absolute inset-x-3 bottom-2 flex items-center justify-between text-[10px] text-white/90">
        <span>浑浊 High T</span>
        <span>清澈 High CWI</span>
      </div>
    </div>
  )
}

function TimeseriesArt() {
  const years = ["2025-05", "2024-04", "2020-01"]
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-secondary">
      <div className="relative h-full w-full">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute left-1/2 h-[55%] w-[55%] overflow-hidden rounded-md border border-card shadow-md"
            style={{ top: `${10 + i * 9}%`, transform: `translateX(-50%) translateX(${i * 6 - 18}px)` }}
          >
            <Image src="/method-timeseries.png" alt="时序合成切片" fill className="object-cover" />
          </div>
        ))}
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 flex-col items-end gap-2 text-[10px] text-foreground/70">
          {years.map((y, idx) => (
            <span key={y}>{idx === 1 ? `→ ${y}` : y}</span>
          ))}
          <span className="text-foreground/40">…</span>
        </div>
      </div>
    </div>
  )
}
