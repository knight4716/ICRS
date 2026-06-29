import { Satellite, Database, LineChart, Globe2, Mail, ShieldCheck } from "lucide-react"
import { DATA_PERIOD, HISTORICAL_RECORD_COUNT } from "@/lib/water-data"

const sources = [
  { name: "Sentinel-2 MSI", desc: "10m 多光谱影像，水色反演主数据源" },
  { name: "MODIS", desc: "海表温度与大尺度水色辅助产品" },
  { name: "ERA5", desc: "再分析气象数据，大气校正与环境关联" },
  { name: "NDTI / 红光反射率", desc: "作为浊度代理并反向标准化为 CWI" },
]

const features = [
  { icon: Satellite, zh: "高时空分辨率", en: "High Resolution", desc: `10m 像元，月度更新，覆盖 ${DATA_PERIOD} 全周期。` },
  { icon: LineChart, zh: "可持续监测", en: "Sustainable Monitoring", desc: "长期时序与趋势分析，揭示时空演变特征。" },
  { icon: ShieldCheck, zh: "可解释可追溯", en: "Interpretable", desc: "透明算法与开放方法，结果可复现可验证。" },
  { icon: Globe2, zh: "多源融合", en: "Multi-source Fusion", desc: "卫星与实测数据联合校准，提升精度。" },
]

export function AboutSection() {
  return (
    <section id="about" className="border-t border-border bg-background">
      <div className="mx-auto w-full max-w-[1100px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex items-end gap-5">
          <div className="font-serif text-6xl font-semibold leading-none text-foreground sm:text-7xl">06</div>
          <div>
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">关于项目</h2>
            <p className="text-sm uppercase tracking-[0.25em] text-teal">About</p>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-pretty leading-relaxed text-foreground">
          「Clear Coast Zhejiang」是一个基于高分辨率卫星遥感与可视化分析的科研项目，定量评估浙江六大沿海旅游地的海水视觉清澈度（CWI），
          揭示其时空演变特征与驱动因素，为海洋旅游管理与可持续发展提供科学依据。
        </p>
        <p className="mt-3 max-w-3xl text-pretty leading-relaxed text-muted-foreground">
          This project applies high-resolution satellite remote sensing and visual analysis to quantify the Coastal Water
          Clarity Index (CWI) for six major tourism destinations in Zhejiang, supporting sustainable coastal management.
        </p>

        {/* features */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.zh} className="flex gap-4 rounded-xl border border-border bg-card p-5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-teal">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{f.zh}</h3>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{f.en}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* data sources */}
        <div className="mt-10 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-teal" />
            <h3 className="text-sm font-semibold text-foreground">数据来源 Data Sources</h3>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {sources.map((s) => (
              <div key={s.name} className="rounded-lg border border-border bg-background p-4">
                <p className="font-medium text-foreground">{s.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] text-muted-foreground">
            时间范围：{DATA_PERIOD.replace("-", ".01 – ")}.12 · 已接入 {HISTORICAL_RECORD_COUNT} 条历史月度记录
          </p>
        </div>

        {/* contact */}
        <div className="mt-6 flex flex-col items-start gap-3 rounded-xl border border-border bg-navy p-6 text-navy-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold">联系我们 Contact</h3>
            <p className="mt-1 text-sm opacity-80">合作、数据获取与方法交流，欢迎与我们联系。</p>
          </div>
          <a
            href="mailto:878096085@qq.com"
            className="inline-flex items-center gap-2 rounded-lg bg-navy-foreground px-4 py-2 text-sm font-medium text-navy transition-opacity hover:opacity-90"
          >
            <Mail className="h-4 w-4" /> 878096085@qq.com
          </a>
        </div>
      </div>
    </section>
  )
}
