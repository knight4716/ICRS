"use client"

import Image from "next/image"
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react"
import { BarChart3, CloudRain, Database, Droplets, Eye, Grid2x2, Info, Scale, SlidersHorizontal } from "lucide-react"
import { MONTHLY as CWI_MONTHLY } from "@/lib/water-data"
import { heatColor } from "@/lib/heat-color"

type VtiRow = {
  site_id: string
  name: string
  city: string
  year: number
  month: number
  aod: number | null
  aod_score: number | null
  precip_mm: number | null
  precip_score: number | null
  rh_pct: number | null
  rh_score: number | null
  vti: number | null
}

// VTI 由三个分量等权合成：AOD（大气透明度）、降水、湿度。
// selectedComponent 驱动本节所有图表——切换后趋势图/热力图/CWI对比图/占比图都改用对应分量重绘。
type VtiComponent = "vti" | "aod" | "rain" | "rh"

const COMPONENT_META: Record<VtiComponent, { label: string; en: string; key: keyof VtiRow; dotColor: string }> = {
  vti: { label: "综合 VTI", en: "Composite VTI", key: "vti", dotColor: "#3f8fd6" },
  aod: { label: "AOD 大气透明度", en: "Aerosol Optical Depth", key: "aod_score", dotColor: "#3f8fd6" },
  rain: { label: "降水分量", en: "Precipitation", key: "precip_score", dotColor: "#2bb6a8" },
  rh: { label: "湿度分量", en: "Relative Humidity", key: "rh_score", dotColor: "#e6c84a" },
}

// CWI对比图里"非CWI"那条线单独配色，避免降水分量(教学色teal)与CWI撞色
const COMPARISON_LINE_COLOR: Record<VtiComponent, string> = {
  vti: "#3f8fd6",
  aod: "#3f8fd6",
  rain: "#d9824a",
  rh: "#e6c84a",
}

function componentValue(row: VtiRow, component: VtiComponent) {
  return row[COMPONENT_META[component].key] as number | null
}

const SITE_ORDER = ["东极岛", "嵊泗列岛", "朱家尖南沙", "松兰山", "洞头岛", "南麂岛"]
const SITE_COLORS: Record<string, string> = {
  东极岛: "#3f8fd6",
  嵊泗列岛: "#2bb6a8",
  朱家尖南沙: "#7fb6a3",
  松兰山: "#e6c84a",
  洞头岛: "#9b83d6",
  南麂岛: "#ef8354",
}

const MODEL_STEPS = [
  {
    icon: Grid2x2,
    zh: "AOD 原始值",
    en: "AEROSOL OPTICAL DEPTH",
    text: "AOD 表示气溶胶光学厚度。数值越高，大气颗粒物越多，远景越灰蒙。",
    note: "原始指标：高值 = 低通透度",
  },
  {
    icon: CloudRain,
    zh: "降水原始值",
    en: "PRECIPITATION",
    text: "月降水越多，云雨、水汽和低能见度天气出现概率越高。",
    note: "原始指标：高值 = 低通透度",
  },
  {
    icon: Droplets,
    zh: "湿度原始值",
    en: "RELATIVE HUMIDITY",
    text: "相对湿度由 2m 气温与露点温度推算。湿度越高，越易形成雾霭与低云。",
    note: "原始指标：高值 = 低通透度",
  },
  {
    icon: SlidersHorizontal,
    zh: "反向标准化",
    en: "INVERSE NORMALIZATION",
    text: "将 AOD、降水和 RH 分别反向归一化为 0–100 的通透度分量分数。分数越高，该维度通透度越好。",
    note: "反向映射：高值 = 高通透度",
  },
  {
    icon: Scale,
    zh: "等权综合",
    en: "EQUAL-WEIGHT INTEGRATION",
    text: "三项通透度分量采用等权平均，输出 VTI 视域通透度指数。当前版本为概念验证模型，后续可引入能见度观测数据进行加权优化。",
    textEn: "Current version uses equal weights as a proof-of-concept; future iterations may introduce visibility observations for weighted optimization.",
  },
  {
    icon: BarChart3,
    zh: "结果输出",
    en: "VTI OUTPUT",
    text: "输出站点-月份 VTI 时序表格，并生成热力图、趋势图与三要素分量贡献图。",
  },
]

function VtiComponentControl({ selected, onChange }: { selected: VtiComponent; onChange: (component: VtiComponent) => void }) {
  const order: VtiComponent[] = ["vti", "aod", "rain", "rh"]
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {order.map((key) => {
        const meta = COMPONENT_META[key]
        const active = selected === key
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={[
              "rounded-md border px-2 py-1.5 text-left text-xs transition-colors",
              active ? "border-teal bg-teal/10 text-foreground" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            <span className="flex items-center gap-1.5">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: meta.dotColor }} />
              <span className="truncate">{meta.label}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

function parseCsv(text: string) {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/)
  const headers = headerLine.split(",")
  return lines.map((line) => {
    const cells = line.split(",")
    const row = Object.fromEntries(headers.map((h, i) => [h, cells[i]]))
    const num = (key: string) => {
      const parsed = Number(row[key])
      return Number.isFinite(parsed) ? parsed : null
    }
    return {
      site_id: row.site_id,
      name: row.name,
      city: row.city,
      year: Number(row.year),
      month: Number(row.month),
      aod: num("aod"),
      aod_score: num("aod_score"),
      precip_mm: num("precip_mm"),
      precip_score: num("precip_score"),
      rh_pct: num("rh_pct"),
      rh_score: num("rh_score"),
      vti: num("vti"),
    } satisfies VtiRow
  })
}

function useVtiRows() {
  const [rows, setRows] = useState<VtiRow[]>([])

  useEffect(() => {
    fetch("/data/zhejiang_vti_2020_2025.csv")
      .then((res) => res.text())
      .then((text) => setRows(parseCsv(text)))
      .catch(() => setRows([]))
  }, [])

  return rows
}

function linePath(points: { x: number; y: number }[]) {
  return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
}

function lineSegments(points: ({ x: number; y: number } | null)[]) {
  const segments: { x: number; y: number }[][] = []
  let current: { x: number; y: number }[] = []

  points.forEach((point) => {
    if (point) {
      current.push(point)
      return
    }
    if (current.length) segments.push(current)
    current = []
  })

  if (current.length) segments.push(current)
  return segments
}

function getYears(rows: VtiRow[]) {
  return Array.from(new Set(rows.map((row) => row.year))).sort((a, b) => a - b)
}

function annualSiteAverage(rows: VtiRow[], site: string, year: number) {
  const values = rows
    .filter((row) => row.name === site && row.year === year && row.vti !== null)
    .map((row) => row.vti as number)
  if (!values.length) return null
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function VtiMonthlyTrendsChart({ rows, component }: { rows: VtiRow[]; component: VtiComponent }) {
  const width = 760
  const height = 300
  const pad = { top: 18, right: 18, bottom: 34, left: 38 }
  const sorted = [...rows].sort((a, b) => a.year - b.year || a.month - b.month)
  const periods = Array.from(new Set(sorted.map((row) => `${row.year}-${String(row.month).padStart(2, "0")}`)))
  const years = getYears(rows)
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom
  const x = (period: string) => pad.left + (periods.indexOf(period) / Math.max(1, periods.length - 1)) * plotW
  const y = (value: number) => pad.top + (1 - value / 100) * plotH
  const ticks = [0, 20, 40, 60, 80, 100]

  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverPeriod, setHoverPeriod] = useState<string | null>(null)

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || !periods.length) return
    const relX = ((event.clientX - rect.left) / rect.width) * width

    let nearest = periods[0]
    let minDist = Infinity
    periods.forEach((period) => {
      const dist = Math.abs(x(period) - relX)
      if (dist < minDist) {
        minDist = dist
        nearest = period
      }
    })
    setHoverPeriod(nearest)
  }

  const hoverValues = hoverPeriod
    ? SITE_ORDER.map((site) => {
        const row = sorted.find((r) => r.name === site && `${r.year}-${String(r.month).padStart(2, "0")}` === hoverPeriod)
        return { site, value: row ? componentValue(row, component) : null }
      })
    : null
  const tooltipLeftPct = hoverPeriod ? Math.max(8, Math.min(92, (x(hoverPeriod) / width) * 100)) : 0

  return (
    <div
      ref={containerRef}
      className="relative h-[300px] w-full min-w-0 overflow-hidden"
      onMouseMove={handleMove}
      onMouseLeave={() => setHoverPeriod(null)}
    >
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${COMPONENT_META[component].label} monthly trends at six sites`} className="h-full w-full">
        {ticks.map((tick) => {
          const yy = y(tick)
          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={yy} y2={yy} stroke="var(--border)" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={yy + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{tick}</text>
            </g>
          )
        })}
        {years.map((year) => (
          <text key={year} x={x(`${year}-01`)} y={height - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">
            {year}
          </text>
        ))}
        <line x1={pad.left} x2={pad.left} y1={pad.top} y2={height - pad.bottom} stroke="var(--border)" />
        <line x1={pad.left} x2={width - pad.right} y1={height - pad.bottom} y2={height - pad.bottom} stroke="var(--border)" />
        {SITE_ORDER.map((site) => {
          const points = sorted
            .filter((row) => row.name === site && componentValue(row, component) !== null)
            .map((row) => {
              const period = `${row.year}-${String(row.month).padStart(2, "0")}`
              return { x: x(period), y: y(componentValue(row, component) ?? 0) }
            })
          return (
            <g key={site}>
              <path d={linePath(points)} fill="none" stroke={SITE_COLORS[site]} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              {points.map((point, index) => (
                <circle key={index} cx={point.x} cy={point.y} r="1.6" fill={SITE_COLORS[site]} />
              ))}
            </g>
          )
        })}

        {hoverPeriod && (
          <line
            x1={x(hoverPeriod)}
            x2={x(hoverPeriod)}
            y1={pad.top}
            y2={height - pad.bottom}
            stroke="var(--foreground)"
            strokeOpacity="0.25"
            strokeDasharray="2 2"
          />
        )}

        {hoverPeriod &&
          hoverValues?.map(({ site, value }) => {
            if (value === null) return null
            return (
              <circle
                key={`hover-${site}`}
                cx={x(hoverPeriod)}
                cy={y(value)}
                r="3.5"
                fill={SITE_COLORS[site]}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
            )
          })}
      </svg>

      {hoverPeriod && hoverValues && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-36 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] shadow-lg"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <div className="font-medium text-foreground">{hoverPeriod}</div>
          <div className="mt-1.5 space-y-1">
            {hoverValues.map(({ site, value }) => (
              <div key={site} className="flex items-center gap-1.5">
                <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: SITE_COLORS[site] }} />
                <span className="truncate text-muted-foreground">{site}</span>
                <span className="ml-auto font-mono font-medium text-foreground">
                  {typeof value === "number" ? value.toFixed(1) : "--"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function CwiVtiComparisonChart({ rows, component }: { rows: VtiRow[]; component: VtiComponent }) {
  const width = 760
  const height = 300
  const pad = { top: 18, right: 18, bottom: 34, left: 38 }
  const periods = Array.from(new Set(rows.map((row) => `${row.year}-${String(row.month).padStart(2, "0")}`))).sort()
  const years = getYears(rows)
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom
  const x = (period: string) => pad.left + (periods.indexOf(period) / Math.max(1, periods.length - 1)) * plotW
  const y = (value: number) => pad.top + (1 - value / 100) * plotH
  const ticks = [0, 20, 40, 60, 80, 100]
  const average = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null)
  const data = periods.map((period) => {
    const [yearText, monthText] = period.split("-")
    const year = Number(yearText)
    const month = Number(monthText)
    const componentValues = rows
      .filter((row) => row.year === year && row.month === month && componentValue(row, component) !== null)
      .map((row) => componentValue(row, component) as number)
    const cwiRow = CWI_MONTHLY.find((row) => row.year === year && row.month === month)
    const cwiValues = cwiRow
      ? SITE_ORDER.map((site) => cwiRow[site]).filter((value): value is number => typeof value === "number").map((value) => value * 100)
      : []
    return {
      period,
      main: average(componentValues),
      cwi: average(cwiValues),
    }
  })

  const series = [
    { key: "main" as const, label: COMPONENT_META[component].label, color: COMPARISON_LINE_COLOR[component] },
    { key: "cwi" as const, label: "CWI", color: "#2bb6a8" },
  ]

  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverPeriod, setHoverPeriod] = useState<string | null>(null)

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect || !periods.length) return
    const relX = ((event.clientX - rect.left) / rect.width) * width

    let nearest = periods[0]
    let minDist = Infinity
    periods.forEach((period) => {
      const dist = Math.abs(x(period) - relX)
      if (dist < minDist) {
        minDist = dist
        nearest = period
      }
    })
    setHoverPeriod(nearest)
  }

  const hoverRow = hoverPeriod ? data.find((row) => row.period === hoverPeriod) ?? null : null
  const tooltipLeftPct = hoverPeriod ? Math.max(8, Math.min(92, (x(hoverPeriod) / width) * 100)) : 0

  return (
    <div
      ref={containerRef}
      className="relative h-[300px] w-full min-w-0 overflow-hidden"
      onMouseMove={handleMove}
      onMouseLeave={() => setHoverPeriod(null)}
    >
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`CWI versus ${COMPONENT_META[component].label} comparison`} className="h-full w-full">
        {ticks.map((tick) => {
          const yy = y(tick)
          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={yy} y2={yy} stroke="var(--border)" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={yy + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">{tick}</text>
            </g>
          )
        })}
        {years.map((year) => (
          <text key={year} x={x(`${year}-01`)} y={height - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">
            {year}
          </text>
        ))}
        <line x1={pad.left} x2={pad.left} y1={pad.top} y2={height - pad.bottom} stroke="var(--border)" />
        <line x1={pad.left} x2={width - pad.right} y1={height - pad.bottom} y2={height - pad.bottom} stroke="var(--border)" />
        {series.map((item) => {
          const points = data.map((row) => {
            const value = row[item.key]
            return value === null ? null : { x: x(row.period), y: y(value) }
          })
          const validPoints = points.filter((point): point is { x: number; y: number } => point !== null)
          return (
            <g key={item.key}>
              {lineSegments(points).map((segment, index) => (
                <path key={index} d={linePath(segment)} fill="none" stroke={item.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              ))}
              {validPoints.map((point, index) => (
                <circle key={index} cx={point.x} cy={point.y} r="1.8" fill={item.color} />
              ))}
            </g>
          )
        })}

        {hoverPeriod && (
          <line
            x1={x(hoverPeriod)}
            x2={x(hoverPeriod)}
            y1={pad.top}
            y2={height - pad.bottom}
            stroke="var(--foreground)"
            strokeOpacity="0.25"
            strokeDasharray="2 2"
          />
        )}

        {hoverRow &&
          series.map((item) => {
            const value = hoverRow[item.key]
            if (value === null) return null
            return (
              <circle
                key={`hover-${item.key}`}
                cx={x(hoverRow.period)}
                cy={y(value)}
                r="3.5"
                fill={item.color}
                stroke="var(--card)"
                strokeWidth="1.5"
              />
            )
          })}
      </svg>

      {hoverRow && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-40 -translate-x-1/2 rounded-lg border border-border bg-card px-3 py-2 text-[11px] shadow-lg"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <div className="font-medium text-foreground">{hoverRow.period}</div>
          <div className="mt-1.5 space-y-1">
            {series.map((item) => {
              const value = hoverRow[item.key]
              return (
                <div key={item.key} className="flex items-center gap-1.5">
                  <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate text-muted-foreground">{item.label}</span>
                  <span className="ml-auto font-mono font-medium text-foreground">
                    {typeof value === "number" ? value.toFixed(1) : "--"}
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

function ComponentScoreShare({
  rows,
  selectedComponent,
  onSelectComponent,
}: {
  rows: VtiRow[]
  selectedComponent: VtiComponent
  onSelectComponent: (component: VtiComponent) => void
}) {
  const years = getYears(rows)
  const yearly = years.map((year) => {
    const values = rows.filter((row) => row.year === year)
    const avg = (key: keyof VtiRow) => {
      const nums = values.map((row) => row[key]).filter((value): value is number => typeof value === "number")
      return nums.reduce((sum, value) => sum + value, 0) / Math.max(1, nums.length)
    }
    const raw = { aod: avg("aod_score"), rain: avg("precip_score"), rh: avg("rh_score") }
    const total = raw.aod + raw.rain + raw.rh || 1
    return {
      year,
      aod: (raw.aod / total) * 100,
      rain: (raw.rain / total) * 100,
      rh: (raw.rh / total) * 100,
    }
  })
  const average = yearly.reduce(
    (acc, row) => ({ aod: acc.aod + row.aod / Math.max(1, yearly.length), rain: acc.rain + row.rain / Math.max(1, yearly.length), rh: acc.rh + row.rh / Math.max(1, yearly.length) }),
    { aod: 0, rain: 0, rh: 0 },
  )
  const donutStyle = {
    background: `conic-gradient(#3f8fd6 0 ${average.aod}%, #2bb6a8 ${average.aod}% ${average.aod + average.rain}%, #e6c84a ${average.aod + average.rain}% 100%)`,
  }
  // 选中了某个具体分量(非"综合VTI")时,把另外两项淡化,视觉上指向当前正在看的那一项
  const opacityFor = (key: VtiComponent) => (selectedComponent !== "vti" && selectedComponent !== key ? 0.3 : 1)

  const legendItems: { key: VtiComponent; dot: string; label: string }[] = [
    { key: "aod", dot: "bg-[#3f8fd6]", label: "AOD（气溶胶）" },
    { key: "rain", dot: "bg-[#2bb6a8]", label: "Rain（降水）" },
    { key: "rh", dot: "bg-[#e6c84a]", label: "RH（湿度）" },
  ]

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold tracking-[0.18em] text-foreground">
        三分量得分占比 <span className="ml-2 text-xs font-normal tracking-[0.18em] text-muted-foreground">COMPONENT SCORE SHARE</span>
      </h3>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        {legendItems.map((item) => {
          const active = selectedComponent === item.key
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectComponent(item.key)}
              className={[
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 transition-colors",
                active ? "border-teal bg-teal/10 text-foreground" : "border-transparent hover:border-border hover:bg-muted",
              ].join(" ")}
            >
              <span className={`size-2.5 rounded-full ${item.dot}`} />
              {item.label}
            </button>
          )
        })}
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="flex h-[250px] items-end gap-3 border-b border-border pl-6">
          {yearly.map((row) => (
            <div key={row.year} className="flex h-full flex-1 flex-col justify-end gap-0">
              <div className="rounded-t-sm bg-[#e6c84a] transition-opacity" style={{ height: `${row.rh}%`, opacity: opacityFor("rh") }} />
              <div className="bg-[#2bb6a8] transition-opacity" style={{ height: `${row.rain}%`, opacity: opacityFor("rain") }} />
              <div className="bg-[#3f8fd6] transition-opacity" style={{ height: `${row.aod}%`, opacity: opacityFor("aod") }} />
              <div className="mt-2 text-center text-[10px] text-muted-foreground">{row.year}</div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center">
          <div className="relative size-44 rounded-full" style={donutStyle}>
            <div className="absolute inset-10 flex flex-col items-center justify-center rounded-full bg-card text-center">
              <span className="text-sm text-muted-foreground">2020-2025</span>
              <span className="text-xs text-muted-foreground">得分占比</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>AOD <b className="font-mono text-foreground">{average.aod.toFixed(1)}%</b></span>
        <span>Rain <b className="font-mono text-foreground">{average.rain.toFixed(1)}%</b></span>
        <span>RH <b className="font-mono text-foreground">{average.rh.toFixed(1)}%</b></span>
      </div>
      <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
        注：此处为标准化后三分量得分占比，不代表模型权重；模型权重仍为等权（各 1/3）。点击上方图例可切换本节其余图表显示的分量。
      </p>
    </div>
  )
}

function VtiHeatmap({ rows, component }: { rows: VtiRow[]; component: VtiComponent }) {
  const years = getYears(rows)
  const months = Array.from({ length: 12 }, (_, index) => index + 1)
  const label = COMPONENT_META[component].label
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[980px]">
        <div className="flex pl-24">
          {years.map((year) => (
            <div key={year} className="flex-1 border-l border-border/30 text-[11px] font-medium text-foreground/70">
              {year}
            </div>
          ))}
        </div>
        <div className="mb-1 flex pl-24">
          {years.map((year) => (
            <div key={year} className="flex flex-1">
              {months.map((month) => (
                <span key={`${year}-${month}`} className="flex-1 text-center text-[7px] text-muted-foreground/70">
                  {month}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="space-y-1">
          {SITE_ORDER.map((site) => (
            <div key={site} className="flex items-center">
              <div className="flex w-24 items-center gap-1.5 pr-2">
                <span className="size-2 rounded-full" style={{ backgroundColor: SITE_COLORS[site] }} />
                <span className="text-[11px] text-foreground">{site}</span>
              </div>
              <div className="flex flex-1 gap-[1px]">
                {years.flatMap((year) =>
                  months.map((month) => {
                    const row = rows.find((r) => r.name === site && r.year === year && r.month === month)
                    const value = row ? componentValue(row, component) : null
                    return (
                      <span
                        key={`${site}-${year}-${month}`}
                        className="h-4 flex-1 rounded-[1px]"
                        style={{ background: heatColor(value) }}
                        title={`${site} ${year}-${String(month).padStart(2, "0")} ${label}: ${value?.toFixed(1) ?? "缺失"}`}
                      />
                    )
                  }),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function VtiModelSection() {
  return (
    <section id="vti-model" className="border-t border-border bg-background">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-end">
          <div className="flex items-end gap-5">
            <span className="font-serif text-6xl font-semibold leading-none text-foreground sm:text-7xl">04</span>
            <div>
              <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">VTI构建：视域通透度模型</h2>
              <p className="text-sm uppercase tracking-[0.25em] text-teal">VTI CONSTRUCTION: VISUAL TRANSPARENCY MODEL</p>
            </div>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground lg:justify-self-end lg:text-right">
            CWI 量化水体清澈度，VTI 量化大气通透度——即游客在海面能看多远、看多清。本模型基于 MODIS 气溶胶光学厚度（AOD）、ERA5-Land 降水与相对湿度数据，经反向标准化与等权融合，输出 0–100 分的视域通透度指数。
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <Database className="h-4 w-4 text-teal" />
          <span className="text-sm font-medium text-foreground">数据来源</span>
          {["MODIS/061/MOD08_M3", "ECMWF/ERA5_LAND/MONTHLY_AGGR", "zhejiang_vti_2020_2025.csv"].map((item) => (
            <span key={item} className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs text-muted-foreground">
              {item}
            </span>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {MODEL_STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <article key={step.zh} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="flex size-7 items-center justify-center rounded-full bg-teal/20 font-mono text-xs text-teal">{index + 1}</span>
                  <Icon className="h-5 w-5 text-teal" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-foreground">{step.zh}</h3>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{step.en}</p>
                <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{step.text}</p>
                {"textEn" in step && step.textEn && (
                  <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">{step.textEn}</p>
                )}
                {"note" in step && step.note && (
                  <p className="mt-3 rounded-md border border-teal/25 bg-teal/10 px-2 py-1.5 text-[10px] font-medium text-teal">
                    {step.note}
                  </p>
                )}
              </article>
            )
          })}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground">大气通透度概念图</h3>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Concept of Atmospheric Transparency</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { src: "/vti/clear-air-coast.png", title: "清洁大气", en: "Clear air" },
                { src: "/vti/hazy-air-coast.png", title: "浑浊大气", en: "Hazy air" },
              ].map((item) => (
                <figure key={item.src} className="overflow-hidden rounded-lg border border-border">
                  <div className="relative aspect-[4/3]">
                    <Image src={item.src} alt={item.title} fill className="object-cover" sizes="240px" />
                  </div>
                  <figcaption className="bg-background px-2 py-1.5 text-center text-[11px] text-foreground">
                    {item.title}
                    <span className="block text-[9px] text-muted-foreground">{item.en}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold text-foreground">三要素影响逻辑</h3>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Three-component Influence Logic</p>
            <p className="mt-4 font-serif text-xl text-teal">空气越干净、雨越少、湿度越低，视域越通透。</p>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center text-[11px] text-muted-foreground">
              <div className="rounded-lg border border-border bg-background p-3">AOD 低<br />颗粒物少</div>
              <div className="rounded-lg border border-border bg-background p-3">降水少<br />云雨干扰弱</div>
              <div className="rounded-lg border border-border bg-background p-3">RH 低<br />雾霭少</div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-foreground">
              <Eye className="h-5 w-5 text-teal" /> VTI 越高，远景越稳定清晰
            </div>
          </div>

          <div className="rounded-xl border border-teal/35 bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">边界说明</h3>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Boundary Note</p>
              </div>
              <Info className="h-5 w-5 text-teal" />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              VTI 是基于气象再分析数据的视域通透度代理指数，不等同于实测能见度，也不代表具体某天的瞬时天气。它用于补充 CWI，从大气条件角度解释游客能否看清远景海面与天际线。
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function VtiHistorySection() {
  const rows = useVtiRows()
  const [component, setComponent] = useState<VtiComponent>("vti")
  const meta = COMPONENT_META[component]

  const summary = useMemo(() => {
    const mainKey = meta.key
    const valid = rows.filter((row) => row[mainKey] !== null)
    const avg = (key: keyof VtiRow) => {
      const values = valid.map((row) => row[key]).filter((v): v is number => typeof v === "number")
      return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
    }
    const avgMain = (key: keyof VtiRow, source: VtiRow[]) => {
      const values = source.map((row) => row[key]).filter((v): v is number => typeof v === "number")
      return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
    }
    const siteAvg = SITE_ORDER.map((site) => {
      const siteRows = rows.filter((row) => row.name === site)
      return { site, value: avgMain(mainKey, siteRows) }
    }).sort((a, b) => b.value - a.value)
    const monthAvg = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1
      const monthRows = rows.filter((row) => row.month === month)
      return { month, value: avgMain(mainKey, monthRows) }
    }).sort((a, b) => b.value - a.value)
    const yearAvg = getYears(rows).map((year) => {
      const yearRows = rows.filter((row) => row.year === year)
      return { year, value: avgMain(mainKey, yearRows) }
    }).sort((a, b) => b.value - a.value)
    return {
      avgMain: avgMain(mainKey, valid),
      aod: avg("aod_score"),
      rain: avg("precip_score"),
      rh: avg("rh_score"),
      bestSite: siteAvg[0],
      bestMonth: monthAvg[0],
      bestYear: yearAvg[0],
    }
  }, [rows, meta.key])

  return (
    <section id="vti-history" className="border-t border-border bg-secondary/30">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-6">
            <div>
              <div className="font-serif text-6xl font-semibold leading-none text-foreground">05</div>
              <h2 className="mt-3 text-xl font-semibold text-foreground">VTI 历史变化分析</h2>
              <p className="text-sm text-muted-foreground">2020-2025 年均 / 月度</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-teal">VTI HISTORICAL TRENDS</p>
            </div>

            <div className="space-y-4 rounded-xl border border-border bg-card p-4">
              <div>
                <div className="text-xs font-medium text-foreground">选择指标分量 COMPONENT</div>
                <div className="mt-1.5">
                  <VtiComponentControl selected={component} onChange={setComponent} />
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-foreground">时间范围 TIME RANGE</div>
                <div className="mt-1 rounded-md border border-border bg-background px-3 py-2 text-center text-sm text-foreground">2020.01 - 2025.12</div>
              </div>
              <div>
                <div className="text-xs font-medium text-foreground">研究区域 REGION</div>
                <div className="mt-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">浙江沿海六个旅游地</div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
              <Info className="mb-2 h-4 w-4 text-teal" />
              VTI 由 AOD、降水、湿度三项分量等权合成；切换上方分量后，下方趋势图、CWI对比图、热力图与占比图会同步改用该分量重绘。
            </div>
          </aside>

          <div className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-4">
              {[
                { label: `平均 ${meta.label}`, value: summary.avgMain.toFixed(1), sub: "0-100" },
                { label: "最佳站点", value: summary.bestSite?.site ?? "--", sub: summary.bestSite ? `${summary.bestSite.value.toFixed(1)} 分` : "--" },
                { label: "最佳年份", value: `${summary.bestYear?.year ?? "--"}`, sub: summary.bestYear ? `${summary.bestYear.value.toFixed(1)} 分` : "--" },
                { label: "记录数", value: String(rows.length), sub: "站点-月份" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">{item.label}</div>
                  <div className="mt-2 text-2xl font-semibold text-foreground">{item.value}</div>
                  <div className="text-[11px] text-muted-foreground">{item.sub}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground">六站{meta.label}月度变化</h3>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">MONTHLY {meta.en.toUpperCase()} TRENDS AT SIX SITES</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {SITE_ORDER.map((site) => (
                  <span key={site} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ backgroundColor: SITE_COLORS[site] }} />
                    {site}
                  </span>
                ))}
              </div>
              <div className="mt-3">
                <VtiMonthlyTrendsChart rows={rows} component={component} />
              </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
              <ComponentScoreShare rows={rows} selectedComponent={component} onSelectComponent={setComponent} />
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="text-sm font-semibold text-foreground">
                  双指数同步对比 <span className="ml-2 text-[11px] font-normal tracking-[0.18em] text-muted-foreground">{meta.label.toUpperCase()} vs CWI</span>
                </h3>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ backgroundColor: COMPARISON_LINE_COLOR[component] }} />{meta.label}</span>
                  <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[#2bb6a8]" />CWI（近岸水色指数）</span>
                </div>
                <div className="mt-3">
                  <CwiVtiComparisonChart rows={rows} component={component} />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  注：本图对比海水本身清澈度（CWI）与{meta.label}是否同步；CWI 有效水体像元不足的月份按缺失值断开显示。
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground">{meta.label}多年变化热力图（月度）</h3>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">MULTI-YEAR {meta.en.toUpperCase()} HEATMAP (Monthly)</p>
              <div className="mt-4">
                <VtiHeatmap rows={rows} component={component} />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                注：颜色表示各站点逐月{meta.label}（0-100分制），深蓝至蓝绿色=分数较低（受该分量限制明显），黄绿至橙红色=分数较高（条件较好）。与03节CWI热力图采用同一套配色。
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
