import { useMemo } from "react"
import { getPeriodLabels, getScaledRows, type TemporalScale, type YearRange } from "@/components/history/scale-data"
import { SITES, SITE_COLORS } from "@/lib/site"
import { heatColor } from "@/lib/heat-color"

export function Heatmap({ scale, yearRange }: { scale: TemporalScale; yearRange?: YearRange }) {
  const data = useMemo(() => getScaledRows(scale, yearRange), [scale, yearRange])
  const periodLabels = getPeriodLabels(scale)
  // 年份列直接从过滤后的真实数据推导,而不是写死的全量年份列表,
  // 这样切换"时间范围"或"时间尺度"时,热力图会和折线图/箱线图保持一致。
  const years = useMemo(() => Array.from(new Set(data.map((row) => row.year))).sort((a, b) => a - b), [data])

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="flex pl-16">
          {years.map((y) => (
            <div key={y} className="flex-1 text-[11px] font-medium text-foreground/70">
              {y}
            </div>
          ))}
        </div>
        <div className="mb-1 flex pl-16">
          {years.map((y) => (
            <div key={y} className="flex flex-1">
              {periodLabels.map((label) => (
                <span key={label || y} className="flex-1 text-center text-[7px] text-muted-foreground/70">
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-1">
          {SITES.map((s) => (
            <div key={s.zh} className="flex items-center">
              <div className="flex w-16 items-center gap-1.5 pr-2">
                <span className="size-2 rounded-full" style={{ backgroundColor: SITE_COLORS[s.zh] }} />
                <span className="text-[11px] text-foreground">{s.zh}</span>
              </div>
              <div className="flex flex-1 gap-[1px]">
                {data.map((r) => (
                  <span
                    key={r.idx}
                    className="h-4 flex-1 rounded-[1px]"
                    style={{ backgroundColor: heatColor(typeof r[s.zh] === "number" ? (r[s.zh] as number) * 100 : null) }}
                    title={`${r.periodLabel}: ${typeof r[s.zh] === "number" ? `${((r[s.zh] as number) * 100).toFixed(1)}分` : "缺失"}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
