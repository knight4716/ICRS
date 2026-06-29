import { CalendarDays, Eye, Waves } from "lucide-react"
import { DATA_PERIOD } from "@/lib/water-data"
import { getCwiSummary, getVtiSummary } from "@/lib/derived-metrics"

export function KeyIndicators() {
  const cwi = getCwiSummary()
  const vti = getVtiSummary()
  const indicators = [
    {
      icon: Waves,
      zh: "全域年均CWI值",
      en: `(${DATA_PERIOD})`,
      value: cwi.averageScore.toFixed(1),
      unit: "/100",
      note: `由 ${cwi.recordCount} 条 CWI 月度记录计算`,
    },
    {
      icon: Eye,
      zh: "全域年均VTI值",
      en: `(${DATA_PERIOD})`,
      value: vti.averageScore.toFixed(1),
      unit: "/100",
      note: `由 ${vti.recordCount} 条 VTI 月度记录计算`,
    },
    {
      icon: CalendarDays,
      zh: "历史最优观测月（CWI）",
      en: `(${DATA_PERIOD})`,
      value: String(cwi.bestMonth ?? "--"),
      unit: cwi.bestMonth ? "月" : "",
      note: "按全域逐月 CWI 均值计算",
    },
    {
      icon: CalendarDays,
      zh: "历史最优观测月（VTI）",
      en: `(${DATA_PERIOD})`,
      value: String(vti.bestMonth ?? "--"),
      unit: vti.bestMonth ? "月" : "",
      note: "按全域逐月 VTI 均值计算",
    },
  ]

  return (
    <section>
      <div className="mb-4 flex items-center gap-3">
        <span className="h-4 w-1 rounded bg-teal" />
        <h2 className="text-sm font-semibold tracking-wide">
          关键指标概览 <span className="ml-1 text-xs font-normal tracking-[0.2em] text-navy-foreground/55">KEY INDICATORS</span>
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {indicators.map((it) => (
          <div
            key={it.zh}
            className="flex flex-col gap-3 rounded-lg border border-navy-foreground/12 bg-navy-foreground/[0.04] p-4"
          >
            <div className="flex items-start justify-between">
              <it.icon className="size-5 text-teal" />
            </div>
            <div className="text-[11px] leading-tight text-navy-foreground/65">
              {it.zh}
              <br />
              <span className="text-[10px] tracking-wide opacity-70">{it.en}</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-2xl font-semibold tracking-tight lg:text-3xl">{it.value}</span>
              <span className="text-xs text-navy-foreground/60">{it.unit}</span>
            </div>
            <div className="border-t border-navy-foreground/10 pt-2 text-[11px] text-navy-foreground/55">{it.note}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
