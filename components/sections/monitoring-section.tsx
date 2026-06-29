"use client"

import Image from "next/image"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Binoculars, Cloud, CloudFog, CloudSun, Info, Loader2, RefreshCw, Sun, Thermometer, Waves, Wind } from "lucide-react"
import { SITES } from "@/lib/site"
import { DATA_PERIOD, MONTHLY } from "@/lib/water-data"

const REFRESH_INTERVAL_MS = 10 * 60 * 1000 // 每10分钟自动重新拉取一次实时接口

const BEST_SITE = SITES[0]

const WEATHER_STATIONS = [
  { zh: "嵊泗列岛", en: "Shengsi Islands", lat: 30.724, lon: 122.458 },
  { zh: "舟山", en: "Zhoushan", lat: 30.016, lon: 122.106 },
  { zh: "宁波", en: "Ningbo", lat: 29.868, lon: 121.544 },
  { zh: "台州", en: "Taizhou", lat: 28.656, lon: 121.421 },
  { zh: "温州", en: "Wenzhou", lat: 27.994, lon: 120.699 },
  { zh: "南麂岛", en: "Nanji Island", lat: 27.465, lon: 121.078 },
]

const MARINE_POINT = { lat: 29.35, lon: 122.1 }

type LiveStation = {
  zh: string
  en: string
  temp: number | null
  cloud: number | null
  humidity: number | null
  precipitation: number | null
  wind: number | null
  code: number | null
}

type MarineLive = {
  sst: number | null
  wave: number | null
  currentSpeed: number | null
  time: string | null
}

function CardHead({ zh, en }: { zh: string; en: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{zh}</h3>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{en}</p>
    </div>
  )
}

function fmt(value: number | null | undefined, digits = 1) {
  return typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "--"
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, value))
}

function liveVtiComponent(station: LiveStation) {
  const scores = [
    typeof station.cloud === "number" ? 100 - station.cloud : null,
    typeof station.humidity === "number" ? 100 - station.humidity : null,
    typeof station.precipitation === "number" ? 100 - Math.min(100, station.precipitation * 25) : null,
  ].filter((value): value is number => typeof value === "number")

  if (!scores.length) return null
  return clampScore(scores.reduce((sum, value) => sum + value, 0) / scores.length)
}

function weatherIcon(code: number | null, cloud: number | null) {
  if (code !== null && code >= 61) return Cloud
  if ((cloud ?? 0) < 25) return Sun
  if ((cloud ?? 0) < 70) return CloudSun
  return Cloud
}

function formatTime(value: string | null) {
  if (!value) return "正在获取"
  return new Date(value).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function sameMonthCwiReference(month: number) {
  const values = MONTHLY.filter((row) => row.month === month).flatMap((row) =>
    SITES.map((site) => row[site.zh]).filter((value): value is number => typeof value === "number"),
  )

  if (!values.length) return null

  return {
    month,
    score: (values.reduce((sum, value) => sum + value, 0) / values.length) * 100,
    sampleCount: values.length,
  }
}

export function MonitoringSection() {
  const bestSiteCwiScore = BEST_SITE.cwi * 100
  const currentMonth = new Date().getMonth() + 1
  const cwiReference = sameMonthCwiReference(currentMonth)
  const [stations, setStations] = useState<LiveStation[]>([])
  const [marine, setMarine] = useState<MarineLive>({ sst: null, wave: null, currentSpeed: null, time: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [lastFetchedAt, setLastFetchedAt] = useState<Date | null>(null)

  const loadLiveData = useCallback(async (signal: AbortSignal) => {
    setLoading(true)
    setError(false)

    try {
      const weatherUrl =
        "https://api.open-meteo.com/v1/forecast?" +
        `latitude=${WEATHER_STATIONS.map((s) => s.lat).join(",")}` +
        `&longitude=${WEATHER_STATIONS.map((s) => s.lon).join(",")}` +
        "&current=temperature_2m,relative_humidity_2m,precipitation,cloud_cover,wind_speed_10m,weather_code&timezone=Asia%2FShanghai"

      const marineUrl =
        `https://marine-api.open-meteo.com/v1/marine?latitude=${MARINE_POINT.lat}&longitude=${MARINE_POINT.lon}` +
        "&current=sea_surface_temperature,wave_height,ocean_current_velocity&velocity_unit=ms&timezone=Asia%2FShanghai"

      const [weatherRes, marineRes] = await Promise.all([
        fetch(weatherUrl, { signal }),
        fetch(marineUrl, { signal }),
      ])

      if (!weatherRes.ok || !marineRes.ok) throw new Error("live api failed")

      const weatherJson = await weatherRes.json()
      const marineJson = await marineRes.json()
      const weatherItems = Array.isArray(weatherJson) ? weatherJson : [weatherJson]

      setStations(
        WEATHER_STATIONS.map((station, index) => {
          const current = weatherItems[index]?.current ?? {}
          return {
            zh: station.zh,
            en: station.en,
            temp: current.temperature_2m ?? null,
            cloud: current.cloud_cover ?? null,
            humidity: current.relative_humidity_2m ?? null,
            precipitation: current.precipitation ?? null,
            wind: current.wind_speed_10m ?? null,
            code: current.weather_code ?? null,
          }
        }),
      )

      setMarine({
        sst: marineJson.current?.sea_surface_temperature ?? null,
        wave: marineJson.current?.wave_height ?? null,
        currentSpeed: marineJson.current?.ocean_current_velocity ?? null,
        time: marineJson.current?.time ?? weatherItems[0]?.current?.time ?? null,
      })
      setLastFetchedAt(new Date())
    } catch (err) {
      if (!signal.aborted) {
        setError(true)
        setStations([])
        setMarine({ sst: null, wave: null, currentSpeed: null, time: null })
      }
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    loadLiveData(controller.signal)
    const intervalId = setInterval(() => loadLiveData(controller.signal), REFRESH_INTERVAL_MS)

    return () => {
      controller.abort()
      clearInterval(intervalId)
    }
  }, [loadLiveData])

  function handleManualRefresh() {
    const controller = new AbortController()
    loadLiveData(controller.signal)
  }

  const averageTemp = useMemo(() => {
    const values = stations.map((s) => s.temp).filter((v): v is number => typeof v === "number")
    if (!values.length) return null
    return values.reduce((sum, value) => sum + value, 0) / values.length
  }, [stations])

  const liveVtiProxy = useMemo(() => {
    const values = stations.map(liveVtiComponent).filter((v): v is number => typeof v === "number")
    if (!values.length) return null
    return values.reduce((sum, value) => sum + value, 0) / values.length
  }, [stations])

  return (
    <section id="monitoring" className="border-t border-border bg-secondary/40">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-end gap-5">
            <div className="font-serif text-6xl font-semibold leading-none text-foreground sm:text-7xl">07</div>
            <div>
              <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">实时监测：海况与遥感快报</h2>
              <p className="text-sm uppercase tracking-[0.25em] text-teal">REAL-TIME MONITORING: MARINE CONDITIONS &amp; REMOTE SENSING BULLETIN</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {lastFetchedAt
              ? `上次更新 ${lastFetchedAt.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} · 每10分钟自动刷新`
              : "正在获取实时数据"}
          </button>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <CardHead zh="实时海表温度 (SST)" en="Live Sea-Surface Temperature" />
              <span className="rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground">°C</span>
            </div>
            <div className="mt-3">
              <div className="font-serif text-5xl font-semibold text-foreground">
                {fmt(marine.sst)}
                <span className="ml-1 align-top text-xl text-teal">°C</span>
              </div>
              <p className="mt-1 text-sm text-foreground">浙江近岸代表海域</p>
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Open-Meteo Marine API</p>
            </div>
            <div className="relative mt-3 h-44 overflow-hidden rounded-lg border border-border">
              <Image src="/sst-map.png" alt="海表温度背景图" fill className="object-cover" sizes="320px" />
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md bg-muted/45 p-2">
                <dt className="text-muted-foreground">浪高 Wave</dt>
                <dd className="font-mono font-medium text-foreground">{fmt(marine.wave)} m</dd>
              </div>
              <div className="rounded-md bg-muted/45 p-2">
                <dt className="text-muted-foreground">海流 Current</dt>
                <dd className="font-mono font-medium text-foreground">{fmt(marine.currentSpeed, 2)} m/s</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-1 text-[11px] text-muted-foreground">
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Info className="h-3 w-3" />}
              {error ? "实时海况获取失败" : `实时接口时间 ${formatTime(marine.time)}`}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <CardHead zh="实时气象 (沿海站点)" en="Live Coastal Weather" />
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="text-[10px] uppercase text-muted-foreground">
                  <th className="pb-2 text-left font-medium">站点 Station</th>
                  <th className="pb-2 text-right font-medium">气温 Temp</th>
                  <th className="pb-2 text-right font-medium">云量</th>
                </tr>
              </thead>
              <tbody>
                {(stations.length ? stations : WEATHER_STATIONS.map((s) => ({ ...s, temp: null, cloud: null, humidity: null, precipitation: null, wind: null, code: null }))).map((s) => {
                  const Icon = weatherIcon(s.code, s.cloud)
                  return (
                    <tr key={s.zh} className="border-t border-border">
                      <td className="py-2.5">
                        <span className="font-medium text-foreground">{s.zh}</span>{" "}
                        <span className="text-[10px] text-muted-foreground">{s.en}</span>
                      </td>
                      <td className="py-2.5 text-right font-mono font-medium text-foreground">{fmt(s.temp)}°C</td>
                      <td className="py-2.5 text-right">
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                          {fmt(s.cloud, 0)}%
                          <Icon className="h-4 w-4 text-teal" />
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="mt-4 flex items-center gap-1 text-[11px] text-muted-foreground">
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wind className="h-3 w-3" />}
              平均气温 {fmt(averageTemp)}°C · Open-Meteo Forecast API
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-1 flex-col rounded-xl border border-border bg-card p-5">
              <CardHead zh="同期历史 CWI 参考" en="Same-Month Historical CWI" />
              <div className="flex flex-1 flex-col items-center justify-center py-6">
                <div className="flex size-24 items-center justify-center rounded-full border-2 border-dashed border-border">
                  <Waves className="h-9 w-9 text-teal/60" />
                </div>
                <p className="mt-4 font-serif text-2xl text-foreground">{cwiReference ? cwiReference.score.toFixed(1) : "--"} /100</p>
                <p className="text-center text-[11px] uppercase tracking-wide text-muted-foreground">
                  {DATA_PERIOD} · {currentMonth}月同期均值
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {cwiReference ? `${cwiReference.sampleCount} 条有效站点-月份样本` : "当前月份暂无历史同期样本"}
                </p>
              </div>
            </div>
            <div className="flex flex-1 flex-col rounded-xl border border-border bg-card p-5">
              <CardHead zh="实时 VTI 代理" en="LIVE VTI PROXY" />
              <div className="flex flex-1 flex-col items-center justify-center py-6">
                <div className="flex size-24 items-center justify-center rounded-full border-2 border-dashed border-border">
                  <Binoculars className="h-9 w-9 text-teal/60" />
                </div>
                <p className="mt-4 font-serif text-2xl text-foreground">{fmt(liveVtiProxy, 0)} /100</p>
                <p className="text-center text-[11px] uppercase tracking-wide text-muted-foreground">
                  基于实时云量、湿度与降水反向估算
                </p>
              </div>
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-xl border border-border">
            <Image src={BEST_SITE.img} alt={`${BEST_SITE.zh}海岸`} fill className="object-cover" sizes="320px" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/45 to-navy/30" />
            <div className="relative flex h-full flex-col justify-between p-5 text-navy-foreground">
              <div>
                <p className="text-xs font-medium opacity-80">实时参考推荐</p>
                <p className="text-[10px] uppercase tracking-wide opacity-60">REAL-TIME REFERENCE &amp; HISTORICAL RANKING</p>
              </div>
              <div>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-semibold">{BEST_SITE.zh}</span>
                      <span className="text-sm opacity-80">{BEST_SITE.en}</span>
                    </div>
                    <p className="mt-1 text-xs opacity-80">{BEST_SITE.county}</p>
                  </div>
                  <div className="flex size-20 flex-col items-center justify-center rounded-full border-2 border-white/40 backdrop-blur-sm">
                    <span className="text-[9px] opacity-70">历史得分</span>
                    <span className="font-serif text-3xl font-semibold">{Math.round(BEST_SITE.score * 100)}</span>
                    <span className="text-[9px] opacity-70">/100</span>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Waves className="h-4 w-4 opacity-80" /> 历史均值 CWI <span className="ml-auto font-medium">{bestSiteCwiScore.toFixed(1)} High</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4 opacity-80" /> 当前 SST <span className="ml-auto font-medium">{fmt(marine.sst)}°C</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CloudFog className="h-4 w-4 opacity-80" /> 当前云量 <span className="ml-auto font-medium">{fmt(stations[0]?.cloud, 0)}%</span>
                  </li>
                </ul>
                <p className="mt-4 flex items-center gap-1 text-[11px] opacity-70">
                  <Info className="h-3 w-3" /> CWI 为 {DATA_PERIOD} 历史同期参考，海况为实时接口
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-4 text-[11px] text-muted-foreground">
          实时海况与气象数据来自 Open-Meteo Forecast / Marine API，页面每10分钟自动重新拉取一次，也可点击右上角按钮手动刷新；CWI 当前展示为 Sentinel-2 历史同期遥感参考，非 2026 年实时反演。VTI 代理基于实时气象数据估算，与卫星过境时间可能存在偏差。
        </p>
      </div>
    </section>
  )
}
