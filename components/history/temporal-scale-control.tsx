"use client"

import type { TemporalScale } from "@/components/history/scale-data"

const SCALES: TemporalScale[] = ["月度", "季度", "年度"]

export function TemporalScaleControl({
  selected,
  onChange,
}: {
  selected: TemporalScale
  onChange: (scale: TemporalScale) => void
}) {
  return (
    <div className="grid grid-cols-3 overflow-hidden rounded-md border border-border text-xs">
      {SCALES.map((scale, index) => {
        const active = selected === scale

        return (
          <button
            key={scale}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(scale)}
            className={[
              "py-1.5 text-center font-medium transition-colors",
              index > 0 ? "border-l border-border" : "",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            {scale}
          </button>
        )
      })}
    </div>
  )
}
