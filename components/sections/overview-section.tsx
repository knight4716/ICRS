import Image from "next/image"
import { KeyIndicators } from "@/components/home/key-indicators"
import { CwiExplainer, DataFlow } from "@/components/home/cwi-dataflow"
import { DATA_PERIOD } from "@/lib/water-data"

const MARKERS = [
  { zh: "嵊泗列岛", en: "Shengsi Islands", city: "舟山" },
  { zh: "东极岛", en: "Dongji Island", city: "舟山" },
  { zh: "朱家尖南沙", en: "Zhujiajian Nansha", city: "舟山" },
  { zh: "松兰山", en: "Songlan Mountain", city: "宁波" },
  { zh: "洞头岛", en: "Dongtou Island", city: "温州" },
  { zh: "南麂岛", en: "Nanji Island", city: "温州" },
]

const [START_YEAR, END_YEAR] = DATA_PERIOD.split("-")

export function OverviewSection() {
  return (
    <section id="overview" className="bg-navy text-navy-foreground">
      <div className="relative overflow-hidden">
        <Image
          src="/hero-zhejiang-coast.png"
          alt="浙江沿海群岛遥感背景图"
          fill
          priority
          className="object-cover opacity-72"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/86 to-navy/38" />
        <div className="relative grid grid-cols-1 lg:min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex min-h-[58vh] flex-col justify-between px-6 pb-10 pt-28 lg:px-12 lg:pt-36">
            <div>
              <div className="mb-6 flex items-baseline gap-3 text-navy-foreground/70">
                <span className="font-serif text-5xl font-light leading-none">01</span>
                <span className="text-xs leading-tight tracking-[0.2em]">
                  PAGE
                  <br />
                  OVERVIEW
                </span>
              </div>
              <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-normal text-navy-foreground lg:text-5xl xl:text-6xl">
                浙江沿海旅游地海水视觉清澈度遥感综合量化
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-navy-foreground/72 lg:text-base">
                Integrated Remote Sensing Quantification of Visual Water Clarity for Six Coastal Tourism Destinations in Zhejiang
              </p>
              <p className="mt-7 max-w-2xl text-[13px] leading-relaxed text-navy-foreground/78 lg:text-sm">
                本项目融合卫星遥感与气象再分析数据，构建CWI（水体清澈度）与VTI（视域通透度）双指数量化模型，系统分析浙江六大滨海旅游地海水清澈度的时空演变及驱动因素，为滨海旅游环境管理与可持续发展提供科学依据。
              </p>
            </div>

            <dl className="mt-10 flex flex-col gap-3 text-[11px] lg:flex-row lg:gap-12">
              <div>
                <dt className="tracking-[0.2em] text-navy-foreground/55">数据来源 / DATA SOURCES</dt>
                <dd className="mt-1 text-navy-foreground/85">Sentinel-2 MSI, MODIS, ERA5, 多源海洋与气象数据</dd>
              </div>
              <div>
                <dt className="tracking-[0.2em] text-navy-foreground/55">时间范围 / TIME RANGE</dt>
                <dd className="mt-1 text-navy-foreground/85">{START_YEAR}.01 - {END_YEAR}.12</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-6 px-6 pb-16 pt-6 lg:px-10 lg:pt-28">
            <div className="grid gap-4 rounded-xl border border-navy-foreground/12 bg-navy/45 p-4 backdrop-blur-sm lg:grid-cols-[1.1fr_0.9fr]">
              <div className="relative min-h-[260px] overflow-hidden rounded-lg border border-navy-foreground/10">
                <Image
                  src="/hero-zhejiang-coast.png"
                  alt="浙江沿海群岛遥感背景图"
                  fill
                  className="object-cover"
                  sizes="520px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/45 to-transparent" />
              </div>

              <div className="flex flex-col justify-between gap-4 p-1">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-teal">Study Sites</p>
                  <h2 className="mt-2 text-xl font-semibold text-navy-foreground">浙江沿海六个旅游地</h2>
                  <p className="mt-2 text-[12px] leading-relaxed text-navy-foreground/65">
                    覆盖舟山、宁波、温州三段典型海岛与海滨旅游地。
                  </p>
                </div>
                <ul className="grid gap-2">
                  {MARKERS.map((m, index) => (
                    <li
                      key={m.zh}
                      className="flex items-center gap-2 rounded-md border border-navy-foreground/10 bg-navy-foreground/[0.04] px-3 py-2"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded bg-teal/20 font-mono text-[10px] text-teal">
                        {index + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium leading-tight text-navy-foreground">{m.zh}</span>
                        <span className="block truncate text-[10px] text-navy-foreground/58">
                          {m.city} / {m.en}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <KeyIndicators />
            <CwiExplainer />
            <DataFlow />
            <p className="text-[11px] text-navy-foreground/45">
              * CWI 与 VTI 均为 0-100 分遥感/气象代理指数；所有指标基于六大目的地综合计算。
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
