import { MONTHLY, type BoxStat, type MonthRow } from "@/components/history/data"
import { SITES } from "@/lib/site"

export type TemporalScale = "月度" | "季度" | "年度"

type ScaledRow = MonthRow & {
  period: string
  periodLabel: string
}

function average(values: unknown[]) {
  const nums = values.filter((v): v is number => typeof v === "number")
  if (!nums.length) return null

  return Number((nums.reduce((sum, v) => sum + v, 0) / nums.length).toFixed(3))
}

function quantile(sorted: number[], q: number) {
  const pos = (sorted.length - 1) * q
  const base = Math.floor(pos)
  const rest = pos - base
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base]
}

function box(values: number[], label: string): BoxStat {
  const sorted = values.sort((a, b) => a - b)

  return {
    month: label,
    min: Number(sorted[0].toFixed(3)),
    q1: Number(quantile(sorted, 0.25).toFixed(3)),
    median: Number(quantile(sorted, 0.5).toFixed(3)),
    q3: Number(quantile(sorted, 0.75).toFixed(3)),
    max: Number(sorted[sorted.length - 1].toFixed(3)),
  }
}

export type YearRange = [number, number]

function filterByYearRange(rows: MonthRow[], yearRange?: YearRange) {
  if (!yearRange) return rows
  const [start, end] = yearRange
  return rows.filter((row) => row.year >= start && row.year <= end)
}

export function getScaledRows(scale: TemporalScale, yearRange?: YearRange): ScaledRow[] {
  const filtered = filterByYearRange(MONTHLY, yearRange)

  if (scale === "月度") {
    // idx is re-sequenced after filtering so x-axis spacing in the charts
    // stays correct regardless of which year range is selected.
    return filtered.map((row, idx) => ({
      ...row,
      idx,
      period: String(row.month).padStart(2, "0"),
      periodLabel: `${row.year}-${String(row.month).padStart(2, "0")}`,
    }))
  }

  const groups = new Map<string, MonthRow[]>()
  filtered.forEach((row) => {
    const key = scale === "季度" ? `${row.year}-Q${Math.ceil(row.month / 3)}` : String(row.year)
    groups.set(key, [...(groups.get(key) ?? []), row])
  })

  return Array.from(groups.entries()).map(([key, rows], idx) => {
    const year = rows[0].year
    const quarter = Math.ceil(rows[0].month / 3)
    const row: ScaledRow = {
      idx,
      year,
      month: scale === "季度" ? quarter : 1,
      label: scale === "年度" || quarter === 1 ? String(year) : "",
      period: scale === "季度" ? `Q${quarter}` : String(year),
      periodLabel: key,
    }

    SITES.forEach((site) => {
      row[site.zh] = average(rows.map((r) => r[site.zh]))
    })

    return row
  })
}

export function getPeriodLabels(scale: TemporalScale) {
  if (scale === "月度") {
    return Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"))
  }

  if (scale === "季度") {
    return ["Q1", "Q2", "Q3", "Q4"]
  }

  return [""]
}

export function getBoxStats(scale: TemporalScale, yearRange?: YearRange): BoxStat[] {
  const rows = getScaledRows(scale, yearRange)
  const groups = new Map<string, number[]>()

  rows.forEach((row) => {
    const key = scale === "年度" ? String(row.year) : row.period
    const values = SITES.map((site) => row[site.zh]).filter((v): v is number => typeof v === "number")
    groups.set(key, [...(groups.get(key) ?? []), ...values])
  })

  return Array.from(groups.entries())
    .filter(([, values]) => values.length > 0)
    .map(([label, values]) => box(values, label))
}
