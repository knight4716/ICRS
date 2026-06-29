import { ArrowDown, ArrowUp } from "lucide-react"
import { AnnualBestCard } from "@/components/history/annual-best-card"
import { ANNUAL_BEST_MONTHS, DATA_PERIOD, KEY_INDICATORS, TREND_TABLE } from "@/lib/water-data"

const trendRows = TREND_TABLE.map((row) => ({ ...row, site: row.zh }))
const topAnnualSite = Object.entries(
  ANNUAL_BEST_MONTHS.reduce<Record<string, number>>((acc, item) => {
    acc[item.site] = (acc[item.site] ?? 0) + 1
    return acc
  }, {}),
).sort((a, b) => b[1] - a[1])[0]

function TrendIcon({ rate, r2 }: { rate: number; r2: string }) {
  const r2Value = Number(r2)
  if (Number.isFinite(r2Value) && r2Value < 0.1) {
    return <span className="font-mono text-muted-foreground">—</span>
  }

  return rate >= 0 ? <ArrowUp className="mx-auto h-3.5 w-3.5" /> : <ArrowDown className="mx-auto h-3.5 w-3.5" />
}

export function SpatialTrend() {
  const averageSlopeScore = KEY_INDICATORS.annualSlope * 100

  return (
    <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground">年度最佳清澈月份真彩色对比</h3>
        <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">
          Annual Clearest-Month True Color Comparison
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {DATA_PERIOD}年间，{topAnnualSite?.[0] ?? "--"}{topAnnualSite?.[1] ?? 0}次入选年度最佳清澈站点
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ANNUAL_BEST_MONTHS.map((item) => (
            <AnnualBestCard key={item.year} item={item} />
          ))}
        </div>
        <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
          注：每年选取 CWI 最高的站点-月份组合。运行真彩色生成脚本后，卡片将展示对应 Sentinel-2 月中位数合成影像。
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground">变化趋势统计表（{DATA_PERIOD}）</h3>
        <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">
          Trend Summary ({DATA_PERIOD})
        </p>
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/60 text-[11px] text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">站点 SITE</th>
                <th className="px-2 py-2 text-right font-medium">
                  变化率
                  <br />
                  （分/年）
                </th>
                <th className="px-2 py-2 text-right font-medium">R²</th>
                <th className="px-2 py-2 text-center font-medium">趋势</th>
              </tr>
            </thead>
            <tbody>
              {trendRows.map((r) => {
                const rateScore = Number(r.rate) * 100
                return (
                  <tr key={r.site} className="border-t border-border">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
                        <span className="font-medium text-foreground">{r.site}</span>
                        <span className="text-[10px] text-muted-foreground">{r.en}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-right font-mono text-foreground">
                      {rateScore >= 0 ? "+" : ""}
                      {rateScore.toFixed(2)}
                    </td>
                    <td className="px-2 py-2 text-right font-mono text-muted-foreground">{r.r2}</td>
                    <td className="px-2 py-2 text-center text-teal">
                      <TrendIcon rate={rateScore} r2={r.r2} />
                    </td>
                  </tr>
                )
              })}
              <tr className="border-t-2 border-border bg-muted/40">
                <td className="px-3 py-2 font-semibold text-foreground">全域平均</td>
                <td className="px-2 py-2 text-right font-mono font-semibold text-foreground">
                  {averageSlopeScore >= 0 ? "+" : ""}
                  {averageSlopeScore.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-right font-mono text-foreground">-</td>
                <td className="px-2 py-2 text-center text-teal">
                  {averageSlopeScore >= 0 ? <ArrowUp className="mx-auto h-3.5 w-3.5" /> : <ArrowDown className="mx-auto h-3.5 w-3.5" />}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          R² &lt; 0.1 表示线性趋势不具统计显著性，未标注趋势方向。
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          六地CWI为0-100分遥感代理指数；表中斜率为按年线性拟合的描述性趋势。
        </p>
      </div>
    </div>
  )
}
