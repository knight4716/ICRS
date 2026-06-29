"use client"

import { useMemo, useRef, useState, type MouseEvent } from "react"
import { getScaledRows, type TemporalScale, type YearRange } from "@/components/history/scale-data"
import { SITES, SITE_COLORS } from "@/lib/site"

const WIDTH = 760
const HEIGHT = 300
const PAD = { top: 16, right: 18, bottom: 34, left: 38 }
const Y_TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1]

function linePath(points: { x: number; y: number }[]) {
  return points.map((p, index) => `${index === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
}

export function TrendChart({ scale, yearRange }: { scale: TemporalScale; yearRange?: YearRange }) {
  const data = useMemo(() => getScaledRows(scale, yearRange), [scale, yearRange])
  const plotWidth = WIDTH - PAD.left - PAD.right
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const x = (idx: number) => PAD.left + (idx / Math.max(1, data.length - 1)) * plotWidth
  const y = (value: number) => PAD.top + (1 - Math.max(0, Math.min(1, value))) * plotHeight
  const xTicks = data.filter((row) => row.label || scale === "年度")

  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const hoverRow = hoverIdx === null ? null : data.find((row) => row.idx === hoverIdx) ?? null

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || !data.length) return
    const relX = ((event.clientX - rect.left) / rect.width) * WIDTH

    let nearest = data[0].idx
    let minDist = Infinity
    data.forEach((row) => {
      const dist = Math.abs(x(row.idx) - relX)
      if (dist < minDist) {
        minDist = dist
        nearest = row.idx
      }
    })
    setHoverIdx(nearest)
  }

  const tooltipLeftPct = hoverRow ? Math.max(8, Math.min(92, (x(hoverRow.idx) / WIDTH) * 100)) : 0

  return (
    <div
      ref={containerRef}
      className="relative h-[300px] w-full min-w-0 overflow-hidden"
      onMouseMove={handleMove}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`${scale} CWI 分数趋势折线图`} className="h-full w-full">
        <rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="transparent" />

        {Y_TICKS.map((tick) => {
          const yy = y(tick)
          return (
            <g key={tick}>
              <line x1={PAD.left} x2={WIDTH - PAD.right} y1={yy} y2={yy} stroke="var(--border)" strokeDasharray="3 3" />
              <text x={PAD.left - 8} y={yy + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">
                {Math.round(tick * 100)}
              </text>
            </g>
          )
        })}

        {xTicks.map((tick) => (
          <text key={`${tick.idx}-${tick.periodLabel}`} x={x(tick.idx)} y={HEIGHT - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">
            {tick.label || tick.year}
          </text>
        ))}

        <line x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={HEIGHT - PAD.bottom} stroke="var(--border)" />
        <line x1={PAD.left} x2={WIDTH - PAD.right} y1={HEIGHT - PAD.bottom} y2={HEIGHT - PAD.bottom} stroke="var(--border)" />

        {SITES.map((site) => {
          const segments: { x: number; y: number }[][] = []
          let current: { x: number; y: number }[] = []

          data.forEach((row) => {
            const value = row[site.zh]
            if (typeof value === "number") {
              current.push({ x: x(row.idx), y: y(value) })
            } else if (current.length) {
              segments.push(current)
              current = []
            }
          })

          if (current.length) segments.push(current)

          return (
            <g key={site.zh}>
              {segments.map((segment, index) => (
                <path
                  key={index}
                  d={linePath(segment)}
                  fill="none"
                  stroke={SITE_COLORS[site.zh]}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {data.map((row) => {
                const value = row[site.zh]
                if (typeof value !== "number") return null
                return <circle key={`${site.zh}-${row.idx}`} cx={x(row.idx)} cy={y(value)} r="1.8" fill={SITE_COLORS[site.zh]} />
              })}
            </g>
          )
        })}

        {hoverRow && (
          <line
            x1={x(hoverRow.idx)}
            x2={x(hoverRow.idx)}
            y1={PAD.top}
            y2={HEIGHT - PAD.bottom}
            stroke="var(--foreground)"
            strokeOpacity="0.25"
            strokeDasharray="2 2"
          />
        )}

        {hoverRow &&
          SITES.map((site) => {
            const value = hoverRow[site.zh]
            if (typeof value !== "number") return null
            return (
              <circle
                key={`hover-${site.zh}`}
                cx={x(hoverRow.idx)}
                cy={y(value)}
                r="3.5"
                fill={SITE_COLORS[site.zh]}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
            )
          })}
      </svg>

      {hoverRow && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-36 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] shadow-lg"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <div className="font-medium text-foreground">{hoverRow.periodLabel}</div>
          <div className="mt-1.5 space-y-1">
            {SITES.map((site) => {
              const value = hoverRow[site.zh]
              return (
                <div key={site.zh} className="flex items-center gap-1.5">
                  <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: SITE_COLORS[site.zh] }} />
                  <span className="truncate text-muted-foreground">{site.zh}</span>
                  <span className="ml-auto font-mono font-medium text-foreground">
                    {typeof value === "number" ? (value * 100).toFixed(1) : "--"}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
