import { ComparisonInteractive } from "@/components/comparison/interactive"
import { SITES } from "@/lib/site"
import { DATA_PERIOD } from "@/lib/water-data"
import { getVtiSummary } from "@/lib/derived-metrics"

// getVtiSummary() reads a CSV file from disk (fs) — this must stay server-side,
// so this file intentionally has NO "use client" directive. The hover-linkage
// interactivity lives in components/comparison/interactive.tsx instead.
const vtiSummary = getVtiSummary()

export function comprehensiveScore(site: { zh: string; cwi: number }) {
  const cwiScore = site.cwi * 100
  const vtiScore = vtiSummary.siteAverages[site.zh] ?? 0
  return cwiScore * 0.5 + vtiScore * 0.5
}

const CARDS = SITES.map((site) => ({
  site,
  cwiScore: site.cwi,
  vtiMean: vtiSummary.siteAverages[site.zh] ?? 0,
  score: comprehensiveScore(site),
}))

const GRADES = [
  { label: "优", range: "75-100", color: "#2f6f7a" },
  { label: "良", range: "50-75", color: "#3f9d8e" },
  { label: "中", range: "25-50", color: "#d6b24a" },
  { label: "差", range: "0-25", color: "#d65a4a" },
]

export function ComparisonSection() {
  return (
    <section id="comparison" className="bg-background">
      <div className="relative mx-auto w-full max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative flex items-end gap-5">
          <div className="font-serif text-6xl font-semibold leading-none text-foreground sm:text-7xl">06</div>
          <div className="border-l border-border pl-5">
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">综合参考：六地对比分析</h2>
            <p className="text-sm uppercase tracking-[0.25em] text-teal">COMPREHENSIVE REFERENCE: INTER-SITE COMPARISON</p>
          </div>
        </div>
        <p className="relative mt-4 max-w-3xl text-sm text-muted-foreground">
          基于 CWI 水体清澈度与 VTI 视域通透度的六个典型海岛及海滨旅游地综合对比评估（{DATA_PERIOD}）
        </p>

        <ComparisonInteractive cards={CARDS} grades={GRADES} />

        <p className="mt-8 text-[11px] text-muted-foreground">
          * 综合得分 = CWI年均值 × 0.5 + VTI年均值 × 0.5（0-100分）；雷达图五维指标由 CWI、VTI、NDTI反向、时间稳定性及综合指数归一化得到。调整时间范围后，CWI、VTI、综合得分三项会按所选区间重新计算；"水色纯净度（NDTI反向）"与"环境综合指数"两项依赖离线遥感反演结果，暂不支持按区间重算，始终显示 2020-2025 全期数值。
        </p>
      </div>
    </section>
  )
}
