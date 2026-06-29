import { Eye, Waves } from "lucide-react"

type ScaleBarProps = {
  label: string
  low: string
  high: string
  gradient: string
}

function ScaleBar({ label, low, high, gradient }: ScaleBarProps) {
  return (
    <div className="min-w-[210px]">
      <div className="text-[11px] tracking-wide text-navy-foreground/60">{label}</div>
      <div className={`mt-3 h-2.5 w-full rounded-full ${gradient}`} />
      <div className="mt-2 flex justify-between text-[11px] text-navy-foreground/55">
        <span>{low}</span>
        <span>50</span>
        <span>{high}</span>
      </div>
    </div>
  )
}

export function CwiExplainer() {
  return (
    <div className="rounded-lg border border-navy-foreground/12 bg-navy-foreground/[0.04] p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <div className="mb-2 flex items-center gap-2">
            <Waves className="size-4 text-teal" />
            <h3 className="text-sm font-semibold">什么是「清澈度指数 CWI」？</h3>
          </div>
          <p className="text-[13px] leading-relaxed text-navy-foreground/70">
            清澈度指数（Clear Water Index，CWI）是基于卫星遥感反演的水色参数构建的0-100量化指标。数值越高，海水越清澈、水色越纯，适用于旅游地评估与环境管理。
          </p>
        </div>
        <ScaleBar
          label="清澈度指数 (CWI, 0-100)"
          low="0 (浑浊)"
          high="100 (清澈)"
          gradient="bg-gradient-to-r from-[#123540] via-[#2f7d8a] to-[#d8e08a]"
        />
      </div>
    </div>
  )
}

export function DataFlow() {
  return (
    <div className="rounded-lg border border-navy-foreground/12 bg-navy-foreground/[0.04] p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <div className="mb-2 flex items-center gap-2">
            <Eye className="size-4 text-teal" />
            <h3 className="text-sm font-semibold">什么是「视域通透度指数 VTI」？</h3>
          </div>
          <p className="text-[13px] leading-relaxed text-navy-foreground/70">
            视域通透度指数（Visual Transparency Index，VTI）是基于MODIS气溶胶光学厚度与ERA5-Land降水、相对湿度构建的0-100气象代理指数。数值越高，代表大气越通透、远景越清晰，游客能看到更远的海天线与海岛轮廓。
          </p>
        </div>
        <ScaleBar
          label="视域通透度指数 (VTI, 0-100)"
          low="0 (朦胧)"
          high="100 (通透)"
          gradient="bg-gradient-to-r from-[#263544] via-[#3d9ca2] to-[#d9df91]"
        />
      </div>
    </div>
  )
}
