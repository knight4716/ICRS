import { useMemo } from "react"
import { getBoxStats, type TemporalScale, type YearRange } from "@/components/history/scale-data"

const MAX = 1.0
const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1.0]

function pct(v: number) {
  return `${(Math.max(0, Math.min(MAX, v)) / MAX) * 100}%`
}

export function SeasonalBoxplot({ scale, yearRange }: { scale: TemporalScale; yearRange?: YearRange }) {
  const data = useMemo(() => getBoxStats(scale, yearRange), [scale, yearRange])

  return (
    <div className="flex h-[300px] w-full gap-2">
      <div className="relative w-8 shrink-0">
        {yTicks.map((t) => (
          <span
            key={t}
            className="absolute right-1 -translate-y-1/2 text-[10px] text-muted-foreground"
            style={{ bottom: pct(t) }}
          >
            {Math.round(t * 100)}
          </span>
        ))}
      </div>

      <div className="relative flex flex-1 items-end gap-1.5 border-l border-border pl-1">
        {yTicks.map((t) => (
          <span
            key={t}
            className="absolute left-0 right-0 border-t border-dashed border-border/60"
            style={{ bottom: pct(t) }}
          />
        ))}
        {data.map((b) => (
          <div key={b.month} className="relative flex h-full flex-1 flex-col items-center">
            <div
              className="relative h-full w-full"
              title={`${b.month}\n最大 ${(b.max * 100).toFixed(1)}\nQ3 ${(b.q3 * 100).toFixed(1)}\n中位数 ${(b.median * 100).toFixed(1)}\nQ1 ${(b.q1 * 100).toFixed(1)}\n最小 ${(b.min * 100).toFixed(1)}`}
            >
              <span
                className="absolute left-1/2 w-px -translate-x-1/2 bg-teal/70"
                style={{ bottom: pct(b.min), height: pct(b.max - b.min) }}
              />
              <span
                className="absolute left-1/2 w-[70%] max-w-5 -translate-x-1/2 rounded-sm border border-[#2f6f7a] bg-[#79b4bf]/55 transition-colors hover:bg-[#79b4bf]/80"
                style={{ bottom: pct(b.q1), height: pct(b.q3 - b.q1) }}
              />
              <span
                className="absolute left-1/2 h-[2px] w-[70%] max-w-5 -translate-x-1/2 bg-[#1b4a52]"
                style={{ bottom: pct(b.median) }}
              />
            </div>
            <span className="mt-1 text-[9px] text-muted-foreground">{b.month}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
