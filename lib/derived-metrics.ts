import { readFileSync } from "fs"
import path from "path"
import { TOTAL_MONTHLY_SLOTS } from "@/lib/water-data"

type CsvRecord = Record<string, string>

const MIN_CWI_WATER_PIXELS = 100

function readCsv(filename: string): CsvRecord[] {
  const file = path.join(process.cwd(), "public", "data", filename)
  const [headerLine, ...lines] = readFileSync(file, "utf8").trim().split(/\r?\n/)
  const headers = headerLine.split(",")

  return lines
    .filter(Boolean)
    .map((line) => {
      const cells = line.split(",")
      return Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? ""]))
    })
}

function num(value: string | undefined) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function mean(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
}

function isValidCwiRecord(row: CsvRecord) {
  const score = num(row.water_clarity_score)
  const waterPixels = num(row.water_pixel_count)
  return score !== null && waterPixels !== null && waterPixels >= MIN_CWI_WATER_PIXELS
}

function bestMonth(records: CsvRecord[], valueKey: string) {
  const groups = new Map<number, number[]>()

  records.forEach((record) => {
    const month = Number(record.month)
    const value = num(record[valueKey])
    if (!Number.isFinite(month) || value === null) return
    groups.set(month, [...(groups.get(month) ?? []), value])
  })

  return Array.from(groups.entries())
    .map(([month, values]) => ({ month, value: mean(values) }))
    .sort((a, b) => b.value - a.value)[0]?.month ?? null
}

export function getCwiSummary() {
  const rows = readCsv("zhejiang_coastal_historical_2020_2025.csv").filter(isValidCwiRecord)
  const scores = rows.map((row) => num(row.water_clarity_score)).filter((value): value is number => value !== null)

  return {
    averageScore: mean(scores),
    bestMonth: bestMonth(rows, "water_clarity_score"),
    recordCount: scores.length,
    availability: TOTAL_MONTHLY_SLOTS ? (scores.length / TOTAL_MONTHLY_SLOTS) * 100 : 0,
  }
}

export function getVtiSummary() {
  const rows = readCsv("zhejiang_vti_2020_2025.csv")
  const scores = rows.map((row) => num(row.vti)).filter((value): value is number => value !== null)
  const siteGroups = new Map<string, number[]>()

  rows.forEach((row) => {
    const value = num(row.vti)
    if (value === null) return
    siteGroups.set(row.name, [...(siteGroups.get(row.name) ?? []), value])
  })

  return {
    averageScore: mean(scores),
    bestMonth: bestMonth(rows, "vti"),
    siteAverages: Object.fromEntries(Array.from(siteGroups.entries()).map(([site, values]) => [site, mean(values)])),
    recordCount: scores.length,
  }
}
