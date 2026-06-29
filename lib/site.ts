import { SITES, SITE_COLORS } from "@/lib/water-data"

export const NAV_ITEMS = [
  { id: "overview", zh: "首页", en: "HOME" },
  { id: "methodology", zh: "CWI反演", en: "CWI Inversion" },
  { id: "history", zh: "CWI历史", en: "CWI History" },
  { id: "vti-model", zh: "VTI构建", en: "VTI Build" },
  { id: "vti-history", zh: "VTI历史", en: "VTI History" },
  { id: "comparison", zh: "综合参考", en: "Comparison" },
  { id: "monitoring", zh: "实时监测", en: "Real-time" },
] as const

export { SITES, SITE_COLORS }
export type { SiteSummary as Site } from "@/lib/water-data"

export const FOOTER_LINKS = ["数据说明", "免责声明", "联系我们"]
