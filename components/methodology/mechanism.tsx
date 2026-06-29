import Image from "next/image"
import { ArrowUpRight, ArrowDownRight, Database, Maximize, Repeat, Share2 } from "lucide-react"

const KEY_POINTS = [
  {
    icon: Database,
    zh: "物理机制驱动：基于水体光谱特性直接反演",
    en: "Physics-driven Retrieval: Based on Inherent Optical Properties of Water",
  },
  { icon: Maximize, zh: "高时空分辨率：10m 像元，月度更新", en: "High Spatiotemporal Resolution: 10m, Monthly" },
  { icon: Repeat, zh: "可持续监测：长期序列，支持趋势分析", en: "Sustainable Monitoring: Long-term Series & Trends" },
  { icon: Share2, zh: "可解释、可追溯：透明算法与开放方法", en: "Interpretable & Traceable: Transparent & Open Methods" },
]

const CWI_CLASS = [
  { color: "#e07a4a", range: "80 - 100", zh: "非常清澈", en: "Very Clear" },
  { color: "#c9d27a", range: "60 - 80", zh: "清澈", en: "Clear" },
  { color: "#7fb6a3", range: "40 - 60", zh: "一般", en: "Moderate" },
  { color: "#2f7d8a", range: "20 - 40", zh: "混浊", en: "Turbid" },
  { color: "#1b3b6f", range: "0 - 20", zh: "非常浑浊", en: "Very Turbid" },
]

export function MechanismSection() {
  return (
    <section className="mt-6 grid grid-cols-1 gap-x-8 gap-y-8 rounded-xl border border-border bg-card p-6 lg:grid-cols-12 lg:divide-x lg:divide-border">
      <div className="lg:col-span-4 lg:pr-8">
        <h3 className="text-lg font-semibold">
          遥感机制{" "}
          <span className="ml-1 text-xs font-normal tracking-[0.25em] text-muted-foreground">
            REMOTE SENSING MECHANISM
          </span>
        </h3>
        <p className="mt-3 max-w-md text-[13px] leading-relaxed text-foreground/80">
          太阳光进入水体后，因吸收与散射作用而衰减。清水对红光吸收强，红光本底反射低；水中悬浮颗粒物增加会增强后向散射，使红光反射相对增强、绿光反射相对降低。本研究采用NDTI作为浊度代理，通过Min-Max反向标准化构建0–100分的清澈度指数（CWI）。
        </p>
        <p className="mt-3 max-w-md text-[12px] leading-relaxed text-muted-foreground">
          Sunlight entering water is attenuated by absorption and scattering. Clear water strongly absorbs red light, yielding low red reflectance; suspended particles increase backscattering, raising red reflectance relative to green and elevating the NDTI turbidity signal. CWI is derived by inversely normalizing the turbidity proxy to a 0–100 scale, where higher values indicate clearer water.
        </p>
        <div className="relative mt-5 aspect-[16/7] overflow-hidden rounded-lg">
          <Image src="/mechanism.png" alt="遥感机制示意图" fill className="object-cover" />
        </div>
      </div>

      <div className="lg:col-span-4 lg:pl-8">
        <div className="grid grid-cols-2 gap-5">
          <WaterColumn
            title="清澈水体（低颗粒物）"
            sub="Clear Water (Low Particles)"
            rows={[
              { icon: ArrowUpRight, color: "#2f9d8e", zh: "绿光相对红光通常更高", en: "Green Often Higher than Red" },
              { icon: ArrowDownRight, color: "#c0392b", zh: "红光本底反射较低", en: "Low Red Background" },
            ]}
          />
          <WaterColumn
            title="浑浊水体（高颗粒物）"
            sub="Turbid Water (High Particles)"
            rows={[
              { icon: ArrowDownRight, color: "#2f9d8e", zh: "绿光反射相对降低", en: "Green Relatively Lower" },
              { icon: ArrowUpRight, color: "#e07a4a", zh: "红光后向散射增强", en: "Red Backscatter Increases" },
            ]}
          />
        </div>
        <div className="relative mt-5 aspect-[16/7] overflow-hidden rounded-lg">
          <Image src="/water-compare.png" alt="清澈与浑浊水体对比" fill className="object-cover" />
        </div>
      </div>

      <div className="flex flex-col items-center lg:col-span-2 lg:px-4">
        <h3 className="text-center text-sm font-semibold">
          关键要点 <span className="text-[11px] font-normal tracking-wide text-muted-foreground">KEY POINTS</span>
        </h3>
        <ul className="mt-4 flex w-full max-w-[260px] flex-col gap-4">
          {KEY_POINTS.map((p) => (
            <li key={p.zh} className="flex items-start gap-2.5">
              <p.icon className="mt-0.5 size-4 shrink-0 text-teal" />
              <span className="leading-tight">
                <span className="block text-[12px] text-foreground">{p.zh}</span>
                <span className="block text-[10px] text-muted-foreground">{p.en}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-2 lg:pl-8">
        <h3 className="text-sm font-semibold">
          CWI 等级说明{" "}
          <span className="block text-[11px] font-normal tracking-wide text-muted-foreground">CWI CLASSIFICATION</span>
        </h3>
        <ul className="mt-4 flex flex-col gap-3">
          {CWI_CLASS.map((c) => (
            <li key={c.range} className="flex items-center gap-2.5">
              <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
              <span className="font-mono text-[12px] text-foreground">{c.range}</span>
              <span className="ml-auto text-right leading-tight">
                <span className="block text-[12px] text-foreground">{c.zh}</span>
                <span className="block text-[10px] text-muted-foreground">{c.en}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground lg:col-span-12">
        说明：CWI 是基于 Sentinel-2 影像构建的水色清澈度遥感代理指数，不等同于实测透明度、实测悬浮泥沙浓度或官方水质等级。
      </div>
    </section>
  )
}

function WaterColumn({
  title,
  sub,
  rows,
}: {
  title: string
  sub: string
  rows: { icon: typeof ArrowUpRight; color: string; zh: string; en: string }[]
}) {
  return (
    <div>
      <div className="text-[12px] font-medium text-foreground">{title}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
      <ul className="mt-3 flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.zh} className="flex items-start gap-2">
            <r.icon className="mt-0.5 size-4 shrink-0" style={{ color: r.color }} />
            <span className="leading-tight">
              <span className="block text-[11px] text-foreground">{r.zh}</span>
              <span className="block text-[9px] text-muted-foreground">{r.en}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
