"use client"

import Image from "next/image"
import { Droplet, Eye, TrendingUp } from "lucide-react"
import { SiteRadar } from "@/components/comparison/radar"
import type { Site } from "@/lib/site"

export function ComparisonCard({
  site,
  cwiScore,
  vtiMean,
  score,
  highlighted = false,
  onHoverChange,
}: {
  site: Site
  cwiScore: number
  vtiMean: number
  score: number
  highlighted?: boolean
  onHoverChange?: (hovered: boolean) => void
}) {
  const cwiValue = cwiScore * 100
  const slopeValue = site.slope * 100
  const slopeText = `${slopeValue >= 0 ? "+" : ""}${slopeValue.toFixed(2)}`

  return (
    <div
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className={`flex flex-col rounded-xl border bg-card p-5 transition-all ${
        highlighted ? "border-teal shadow-md ring-1 ring-teal/40" : "border-border"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative size-12 overflow-hidden rounded-full border border-border">
          <Image src={site.img} alt={site.zh} fill className="object-cover" sizes="48px" />
        </div>
        <div>
          <div className="text-lg font-semibold text-foreground">{site.zh}</div>
          <div className="text-xs text-muted-foreground">{site.en}</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="text-xs text-muted-foreground">综合得分</div>
        <div className="flex items-baseline gap-1">
          <span className="font-serif text-4xl font-semibold text-foreground">{score.toFixed(1)}</span>
          <span className="text-sm text-muted-foreground">/100</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal to-[#9fc27a]"
            style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
          />
        </div>
      </div>

      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Droplet className="h-3.5 w-3.5 text-teal" /> CWI年均值
          </dt>
          <dd className="font-mono font-medium text-foreground">{cwiValue.toFixed(1)}</dd>
        </div>
        <div className="flex items-center justify-between border-b border-border pb-2">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <Eye className="h-3.5 w-3.5 text-teal" /> VTI年均值
          </dt>
          <dd className="font-mono font-medium text-foreground">{vtiMean.toFixed(1)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5 text-teal" /> CWI时序趋势 (分/年，全期)
          </dt>
          <dd className="font-mono font-medium text-foreground">{slopeText}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="text-xs font-medium text-foreground">指标雷达（标准化）</div>
        <SiteRadar values={[cwiScore, site.radar[4], site.radar[1], vtiMean / 100, score / 100]} />
      </div>
    </div>
  )
}
