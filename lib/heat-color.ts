// 统一的热力图配色方案：03节CWI热力图与05节VTI热力图共用这一份，
// 避免同一个网站里两张"分数越高越好"的热力图用了两套不一致的视觉语言。
//
// 统一为 0-100 分制：深蓝 = 低分（浑浊/低通透），橙红 = 高分（清澈/高通透）。
// 不做低端clamp——之前03节热力图把20分以下都压成同一种颜色，这次一并去掉，
// 跟雷达图的修复保持同一个原则：不人为压缩数据的真实差距。

type ColorStop = { t: number; c: [number, number, number] }

const STOPS: ColorStop[] = [
  { t: 0, c: [27, 59, 111] }, // 深蓝
  { t: 35, c: [47, 125, 138] }, // 蓝绿
  { t: 65, c: [200, 210, 122] }, // 黄绿
  { t: 100, c: [224, 122, 74] }, // 橙红
]

const MISSING_PATTERN =
  "repeating-linear-gradient(135deg, var(--muted), var(--muted) 3px, var(--background) 3px, var(--background) 6px)"

/** value 统一传 0-100 分制；null 表示数据缺失，渲染斜纹底纹。 */
export function heatColor(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return MISSING_PATTERN

  const v = Math.max(0, Math.min(100, value))
  let lo = STOPS[0]
  let hi = STOPS[STOPS.length - 1]

  for (let i = 0; i < STOPS.length - 1; i++) {
    if (v >= STOPS[i].t && v <= STOPS[i + 1].t) {
      lo = STOPS[i]
      hi = STOPS[i + 1]
      break
    }
  }

  const span = Math.max(1, hi.t - lo.t)
  const f = (v - lo.t) / span
  const rgb = lo.c.map((channel, index) => Math.round(channel + f * (hi.c[index] - channel)))
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
}
