const AXES = [
  "水体清澈度",
  "水色纯净度",
  "环境综合指数",
  "大气通透度",
  "时间稳定性",
] as const

const AXIS_SUBTITLES = [
  "CWI年均值",
  "NDTI反向",
  "CWI+VTI融合",
  "VTI年均值",
  "CWI月度标准差反向",
] as const

const CENTER = 80
const RADIUS = 48

function point(index: number, radius: number) {
  const angle = -Math.PI / 2 + (Math.PI * 2 * index) / AXES.length
  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  }
}

function polygon(points: { x: number; y: number }[]) {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
}

export function SiteRadar({ values }: { values: [number, number, number, number, number] }) {
  // 直接线性映射到半径：0分=中心点，1分=最外圈。
  // 之前这里有 `0.16 + clamped * 0.84` 的人为下限，会让0分的指标看起来仍有16%的填充，
  // 视觉上压缩了真实差距、夸大了低分站点的表现，属于误导性设计，已移除。
  const normalized = values.map((value) => Math.max(0, Math.min(1, value)))
  const valuePoints = normalized.map((value, index) => point(index, RADIUS * value))

  return (
    <div className="h-[180px] w-full">
      <svg viewBox="0 0 160 170" role="img" aria-label="五项标准化指标雷达图" className="h-full w-full">
        {[0.2, 0.4, 0.6, 0.8, 1].map((level) => (
          <polygon
            key={level}
            points={polygon(AXES.map((_, index) => point(index, RADIUS * level)))}
            fill="none"
            stroke="var(--border)"
            strokeWidth="0.8"
            opacity={level === 1 ? 0.85 : 0.55}
          />
        ))}

        {AXES.map((_, index) => {
          const end = point(index, RADIUS)
          return (
            <line
              key={index}
              x1={CENTER}
              y1={CENTER}
              x2={end.x}
              y2={end.y}
              stroke="var(--border)"
              strokeWidth="0.8"
              opacity="0.7"
            />
          )
        })}

        <polygon
          points={polygon(valuePoints)}
          fill="#79b4bf"
          fillOpacity="0.48"
          stroke="#2f9d8e"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {valuePoints.map((p, index) => (
          <circle key={index} cx={p.x} cy={p.y} r="2.2" fill="#2f9d8e" stroke="#0f2a30" strokeWidth="0.7" />
        ))}

        {AXES.map((axis, index) => {
          const label = point(index, RADIUS + 18)
          const anchor = index === 0 ? "middle" : label.x > CENTER ? "start" : "end"

          return (
            <text
              key={axis}
              x={label.x}
              y={label.y + (index === 0 ? -4 : 1)}
              textAnchor={anchor}
              className="fill-muted-foreground text-[7px]"
            >
              <tspan x={label.x} dy="0">{axis}</tspan>
              <tspan x={label.x} dy="8">{AXIS_SUBTITLES[index]}</tspan>
            </text>
          )
        })}
      </svg>
    </div>
  )
}
