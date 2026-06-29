"use client"

import Image from "next/image"
import { Info } from "lucide-react"
import { useState } from "react"
import { TrendChart } from "@/components/history/trend-chart"
import { SeasonalBoxplot } from "@/components/history/seasonal-boxplot"
import { SpatialTrend } from "@/components/history/spatial-trend"
import { TemporalScaleControl } from "@/components/history/temporal-scale-control"
import { Heatmap } from "@/components/history/heatmap"
import type { TemporalScale } from "@/components/history/scale-data"
import { SITES, SITE_COLORS } from "@/lib/site"
import { DATA_PERIOD, YEARS } from "@/lib/water-data"

function LegendDots() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {SITES.map((s) => (
        <div key={s.zh} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ backgroundColor: SITE_COLORS[s.zh] }} />
          <span className="text-xs text-foreground">{s.zh}</span>
          <span className="text-[10px] text-muted-foreground">{s.en}</span>
        </div>
      ))}
    </div>
  )
}

export function HistorySection() {
  const [scale, setScale] = useState<TemporalScale>("月度")
  const [yearStart, setYearStart] = useState<number>(YEARS[0])
  const [yearEnd, setYearEnd] = useState<number>(YEARS[YEARS.length - 1])
  const yearRange: [number, number] = [yearStart, yearEnd]

  function handleYearStartChange(value: number) {
    setYearStart(value)
    if (value > yearEnd) setYearEnd(value)
  }

  function handleYearEndChange(value: number) {
    setYearEnd(value)
    if (value < yearStart) setYearStart(value)
  }

  return (
    <section id="history" className="bg-background">
      <div className="relative h-28 w-full overflow-hidden border-y border-border">
        <Image src="/history-banner.png" alt="浙江沿海卫星遥感数据流" fill className="object-cover" />
        <div className="absolute inset-0 bg-navy/40" />
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-6">
            <div>
              <div className="font-serif text-5xl font-semibold leading-none text-foreground">03</div>
              <h2 className="mt-3 text-xl font-semibold text-foreground">CWI历史变化分析</h2>
              <p className="text-sm text-muted-foreground">（{DATA_PERIOD}）</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-teal">CWI HISTORICAL TRENDS</p>
            </div>

            <div className="space-y-4 rounded-xl border border-border bg-card p-4">
              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-medium text-foreground">
                  选择指标 <Info className="h-3 w-3 text-muted-foreground" />
                </label>
                <div className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">
                  水体清澈度指数 (CWI)
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">时间范围 TIME RANGE</label>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="起始年份"
                    value={yearStart}
                    onChange={(e) => handleYearStartChange(Number(e.target.value))}
                    className="flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-center text-sm text-foreground"
                  >
                    {YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <span className="text-muted-foreground">-</span>
                  <select
                    aria-label="结束年份"
                    value={yearEnd}
                    onChange={(e) => handleYearEndChange(Number(e.target.value))}
                    className="flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-center text-sm text-foreground"
                  >
                    {YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">时间尺度 TEMPORAL SCALE</label>
                <TemporalScaleControl selected={scale} onChange={setScale} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-foreground">研究区域 REGION</label>
                <div className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">
                  浙江沿海近岸海域（全域）
                </div>
              </div>
            </div>

            <div className="flex gap-2 rounded-xl border border-border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
              <p>
                <span className="font-medium text-foreground">说明：</span>
                数据基于云检测与大气校正后的 Sentinel-2 卫星反演结果；有效水体像元不足 100 的月份按缺失值处理，调整时间范围或切换时间尺度都会同步重绘折线图、箱线图与热力图。
              </p>
            </div>
          </aside>

          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">六站CWI月度变化</h3>
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">MONTHLY CWI TRENDS AT SIX SITES</p>
                  </div>
                </div>
                <div className="mt-3">
                  <LegendDots />
                </div>
                <div className="mt-3">
                  <TrendChart scale={scale} yearRange={yearRange} />
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground">季节性分布箱线图</h3>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">SEASONAL DISTRIBUTION BOXPLOT</p>
                <div className="mt-3">
                  <SeasonalBoxplot scale={scale} yearRange={yearRange} />
                </div>
              </div>
            </div>

            <SpatialTrend />

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground">多年CWI变化热力图（{scale}）</h3>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">MULTI-YEAR CWI HEATMAP ({scale === "月度" ? "Monthly" : scale === "季度" ? "Quarterly" : "Annual"})</p>
              <div className="mt-4">
                <Heatmap scale={scale} yearRange={yearRange} />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                注：颜色表示CWI分数（0-100分制），深蓝至蓝绿色=低分（浑浊），黄绿至橙红色=高分（清澈）。05节VTI热力图采用同一套配色，便于跨指标对比。
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
