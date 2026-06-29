import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { OverviewSection } from "@/components/sections/overview-section"
import { MethodologySection } from "@/components/sections/methodology-section"
import { HistorySection } from "@/components/sections/history-section"
import { VtiHistorySection, VtiModelSection } from "@/components/sections/vti-section"
import { ComparisonSection } from "@/components/sections/comparison-section"
import { MonitoringSection } from "@/components/sections/monitoring-section"

export default function Page() {
  return (
    <div className="bg-background">
      <SiteHeader />
      <main>
        <OverviewSection />
        <MethodologySection />
        <HistorySection />
        <VtiModelSection />
        <VtiHistorySection />
        <ComparisonSection />
        <MonitoringSection />
      </main>
      <SiteFooter />
    </div>
  )
}
