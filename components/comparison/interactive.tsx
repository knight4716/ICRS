"use client"

import { useEffect, useMemo, useState } from "react"
import { Info } from "lucide-react"
import { ComparisonCard } from "@/components/comparison/site-card"
import type { Site } from "@/lib/site"
import { DATA_PERIOD, MONTHLY, YEARS } from "@/lib/water-data"

type CardData = { site: Site; cwiScore: number; vtiMean: number; score: number }
type Grade = { label: string; range: string; color: string }
type VtiPoint = { name: string; year: number; month: number; vti: number | null }

function rankColor(i: number) {
  return i === 0 ? "#2f6f7a" : i === 1 ? "#3f9d8e" : "#7fb6a3"
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

// 只解析这里真正用到的列(name/year/month/vti),不需要vti-section.tsx那份完整解析逻辑。
function parseVtiRows(text: string): VtiPoint[] {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/)
  const headers = headerLine.split(",")
  const nameIdx = headers.indexOf("name")
  const yearIdx = headers.indexOf("year")
  const monthIdx = headers.indexOf("month")
  const vtiIdx = headers.indexOf("vti")

  return lines
    .filter(Boolean)
    .map((line) => {
      const cells = line.split(",")
      const vtiRaw = Number(cells[vtiIdx])
      return {
        name: cells[nameIdx],
        year: Number(cells[yearIdx]),
        month: Number(cells[monthIdx]),
        vti: Number.isFinite(vtiRaw) ? vtiRaw : null,
      }
    })
}

// 按选中的年份区间重新计算CWI/VTI/综合得分。
// CWI直接用MONTHLY(纯前端数据,无需fetch)按年份过滤后取均值；
// VTI用client端fetch到的CSV按站点+年份过滤后取均值，CSV还没加载完时先退回服务端传入的全期均值，避免出现空白。
// 注意：雷达图另外两个维度(NDTI反向、环境综合指数)是离线遥感反演结果，这里没有按月拆分的原始数据，无法重算，始终用站点的全期静态值。
function computeCardsForRange(initialCards: CardData[], yearRange: [number, number], vtiRows: VtiPoint[]): CardData[] {
  const [start, end] = yearRange
  return initialCards.map(({ site, vtiMean: fallbackVtiMean }) => {
    const cwiValues = MONTHLY.filter((row) => row.year >= start && row.year <= end)
      .map((row) => row[site.zh])
      .filter((value): value is number => typeof value === "number")
    const cwiScore = average(cwiValues) ?? site.cwi

    let vtiMean = fallbackVtiMean
    if (vtiRows.length) {
      const vtiValues = vtiRows
        .filter((row) => row.name === site.zh && row.year >= start && row.year <= end && row.vti !== null)
        .map((row) => row.vti as number)
      const avg = average(vtiValues)
      if (avg !== null) vtiMean = avg
    }

    return {
      site,
      cwiScore,
      vtiMean,
      score: cwiScore * 100 * 0.5 + vtiMean * 0.5,
    }
  })
}

// cards 是服务端按全期(2020-2025)算好传入的初始值；这里在客户端加了时间范围筛选，
// 调整区间后 CWI/VTI/综合得分 三项会基于真实月度数据重新计算并驱动卡片网格、排名表、雷达图同步更新。
export function ComparisonInteractive({ cards, grades }: { cards: CardData[]; grades: Grade[] }) {
  const [hoveredSite, setHoveredSite] = useState<string | null>(null)
  const [yearStart, setYearStart] = useState<number>(YEARS[0])
  const [yearEnd, setYearEnd] = useState<number>(YEARS[YEARS.length - 1])
  const [vtiRows, setVtiRows] = useState<VtiPoint[]>([])

  useEffect(() => {
    fetch("/data/zhejiang_vti_2020_2025.csv")
      .then((res) => res.text())
      .then((text) => setVtiRows(parseVtiRows(text)))
      .catch(() => setVtiRows([]))
  }, [])

  function handleYearStartChange(value: number) {
    setYearStart(value)
    if (value > yearEnd) setYearEnd(value)
  }

  function handleYearEndChange(value: number) {
    setYearEnd(value)
    if (value < yearStart) setYearStart(value)
  }

  const displayCards = useMemo(
    () => computeCardsForRange(cards, [yearStart, yearEnd], vtiRows),
    [cards, yearStart, yearEnd, vtiRows],
  )
  const displayRanked = useMemo(() => [...displayCards].sort((a, b) => b.score - a.score), [displayCards])

  const isFiltered = yearStart !== YEARS[0] || yearEnd !== YEARS[YEARS.length - 1]
  const rangeLabel = isFiltered ? `${yearStart}-${yearEnd}` : DATA_PERIOD

  return (
    <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_260px]">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {displayCards.map(({ site, cwiScore, vtiMean, score }) => (
          <ComparisonCard
            key={site.zh}
            site={site}
            cwiScore={cwiScore}
            vtiMean={vtiMean}
            score={score}
            highlighted={hoveredSite === site.zh}
            onHoverChange={(hovered) => setHoveredSite(hovered ? site.zh : null)}
          />
        ))}
      </div>

      <aside className="space-y-5">
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold text-foreground">时间范围 TIME RANGE</h3>
          <div className="mt-3 flex items-center gap-2">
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
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            CWI、VTI、综合得分会按所选区间重新计算；雷达图中"水色纯净度"与"环境综合指数"两项依赖离线遥感反演结果，暂不支持按区间重算，始终显示全期数值。
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">综合排名（{rangeLabel}）</h3>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            综合得分 = CWI年均值 × 0.5 + VTI年均值 × 0.5
          </p>
          <ol className="mt-4 space-y-2">
            {displayRanked.map(({ site, score }, i) => (
              <li
                key={site.zh}
                onMouseEnter={() => setHoveredSite(site.zh)}
                onMouseLeave={() => setHoveredSite(null)}
                className={`flex items-center gap-3 rounded-md px-1.5 py-1 text-sm transition-colors ${
                  hoveredSite === site.zh ? "bg-teal/10 ring-1 ring-teal/40" : ""
                }`}
              >
                <span
                  className="flex size-5 shrink-0 items-center justify-center rounded text-[11px] font-semibold text-primary-foreground"
                  style={{ backgroundColor: rankColor(i) }}
                >
                  {i + 1}
                </span>
                <span className="font-medium text-foreground">{site.zh}</span>
                <span className="text-[11px] text-muted-foreground">{site.en}</span>
                <span className="ml-auto font-mono font-medium text-foreground">{score.toFixed(1)}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">推荐等级</h3>
          <ul className="mt-4 space-y-2.5">
            {grades.map((g) => (
              <li key={g.label} className="flex items-center gap-2.5 text-sm">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                <span className="font-medium text-foreground">{g.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">（{g.range}）</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-2 rounded-xl border border-border bg-muted/40 p-4 text-[11px] leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
          <p>综合得分：基于CWI与VTI等权融合的综合得分；VTI年均值由 zhejiang_vti_2020_2025.csv 自动汇总。</p>
        </div>
      </aside>
    </div>
  )
}
