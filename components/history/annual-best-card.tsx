"use client"

import { useState } from "react"
import { ImageOff } from "lucide-react"

type AnnualBest = {
  year: number
  site: string
  en: string
  month: number
  score: number
  imageCount: number
  cloudFilter: number
  cloudSuspect: boolean
  image: string
}

export function AnnualBestCard({ item }: { item: AnnualBest }) {
  const [missing, setMissing] = useState(false)
  const highlightBest = item.year === 2025 && item.en === "Nanji Island" && item.score >= 1

  return (
    <article className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="relative aspect-[4/3] bg-muted/60">
        {!missing ? (
          <img
            src={item.image}
            alt={`${item.year} 年 ${item.site} ${item.month} 月 Sentinel-2 真彩色影像`}
            className="h-full w-full object-cover"
            onError={() => setMissing(true)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center text-muted-foreground">
            <ImageOff className="h-6 w-6 text-teal" />
            <p className="text-[11px] leading-relaxed">
              待生成 Sentinel-2
              <br />
              真彩色影像
            </p>
          </div>
        )}
        <div className="absolute left-2 top-2 rounded bg-black/55 px-2 py-0.5 font-mono text-xs font-semibold text-white">
          {item.year}
        </div>
      </div>

      <div className="space-y-2 p-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground">{item.site}</h4>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{item.en}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
          <div>
            <dt className="text-muted-foreground">最佳月份</dt>
            <dd className="font-mono text-foreground">{String(item.month).padStart(2, "0")} 月</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">CWI</dt>
            <dd className="font-mono text-foreground">
              {(item.score * 100).toFixed(1)}分{highlightBest ? " ★" : ""}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">合成影像</dt>
            <dd className="font-mono text-foreground">{item.imageCount} 景</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">云量阈值</dt>
            <dd className="font-mono text-foreground">{item.cloudFilter}%</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}
