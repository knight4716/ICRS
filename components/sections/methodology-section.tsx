import { Fragment } from "react"
import {
  Satellite,
  Calendar,
  Layers,
  Wind,
  Cloud,
  Eraser,
  Ruler,
  Clock,
  CloudOff,
  GitMerge,
  ScanSearch,
  ChevronRight,
} from "lucide-react"
import { PageHeading } from "@/components/page-heading"
import { MechanismSection } from "@/components/methodology/mechanism"
import { StepCard } from "@/components/methodology/step-card"
import { DATA_PERIOD } from "@/lib/water-data"

const STEPS = [
  {
    n: 1,
    zh: "卫星遥感影像获取",
    en: "Satellite Remote Sensing Imagery",
    image: "/method-satellite.png",
    bullets: [
      { icon: Satellite, zh: "Sentinel-2 MSI (10m)" },
      { icon: Calendar, zh: DATA_PERIOD.replace("-", " - ") },
      { icon: Layers, zh: "多时相影像采集", en: "Multi-temporal Acquisition" },
    ],
  },
  {
    n: 2,
    zh: "大气校正与云掩膜",
    en: "Atmospheric Correction & Cloud Masking",
    image: "/method-cloudmask.png",
    bullets: [
      { icon: Wind, zh: "大气校正：Sen2Cor", en: "Atmospheric Correction: Sen2Cor" },
      { icon: Cloud, zh: "云检测与云掩膜（SCL）", en: "Cloud Detection & Masking (SCL)" },
      { icon: Eraser, zh: "去除云影与坏像元", en: "Remove Cloud Shadow & Bad Pixels" },
    ],
  },
  {
    n: 3,
    zh: "浊度敏感特征提取",
    en: "Turbidity-Sensitive Feature Extraction",
    formula: true,
    footerNote: {
      zh: "NDTI↑ → 浊度↑",
      en: "Higher NDTI indicates a stronger turbidity proxy signal",
    },
  },
  {
    n: 4,
    zh: "清澈度指数构建",
    en: "Clear Water Index (CWI) Construction",
    turbidity: true,
    bullets: [{ icon: CloudOff, zh: "浊度代理↑ → CWI↓", en: "Higher Turbidity Proxy → Lower CWI" }],
  },
  {
    n: 5,
    zh: "时序合成",
    en: "Time-series Compositing",
    timeseries: true,
    bullets: [
      { icon: GitMerge, zh: "月度合成（中位数）", en: "Monthly Composite (Median)" },
      {
        icon: ScanSearch,
        zh: "抑制云残留与异常值，保留典型水色信号",
        en: "Suppress Cloud Residuals & Outliers, Retain Typical Water Signals",
      },
    ],
  },
  {
    n: 6,
    zh: "清澈度指数（CWI）输出",
    en: "CWI Output",
    image: "/method-cwi-output.png",
    cwiLegend: true,
    bullets: [
      { icon: Ruler, zh: "10m 空间分辨率", en: "10m Spatial Resolution" },
      { icon: Clock, zh: "月度 / 季度 / 年度产品", en: "Monthly / Seasonal / Annual Products" },
    ],
  },
] as const

export function MethodologySection() {
  return (
    <section id="methodology" className="bg-background text-foreground">
      <div className="mx-auto max-w-[1600px] px-6 py-20 lg:px-10">
        <PageHeading
          index="02"
          zh="CWI反演：水体清澈度遥感监测"
          en="CWI INVERSION: REMOTE SENSING OF WATER CLARITY"
          descZh="基于Sentinel-2多光谱影像，通过红绿波段反射率构建NDTI浊度代理，经反向标准化生成0–100分的水体清澈度指数（CWI），实现浙江滨海旅游区高时空分辨率的近岸水色监测。"
        />

        <div className="mt-10 hidden items-stretch xl:flex">
          {STEPS.map((step, i) => (
            <Fragment key={step.n}>
              <div className="flex-1">
                <StepCard {...step} />
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex shrink-0 items-center px-1.5 text-muted-foreground/50">
                  <ChevronRight className="size-5" />
                </div>
              )}
            </Fragment>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:hidden">
          {STEPS.map((step) => (
            <StepCard key={step.n} {...step} />
          ))}
        </div>

        <MechanismSection />
      </div>
    </section>
  )
}
