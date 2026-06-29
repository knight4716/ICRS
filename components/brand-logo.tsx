import { cn } from "@/lib/utils"

export function BrandLogo({
  className,
  textClassName,
  subTextClassName,
}: {
  className?: string
  textClassName?: string
  subTextClassName?: string
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <WaveMark className="h-9 w-9 shrink-0" />
      <div className="leading-none">
        <div className={cn("font-serif text-lg font-semibold tracking-[0.18em]", textClassName)}>CLEAR COAST</div>
        <div className={cn("font-serif text-xs tracking-[0.42em] text-teal", subTextClassName)}>ZHEJIANG</div>
      </div>
    </div>
  )
}

export function WaveMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      <path
        d="M9 27c3-3.2 6-3.2 9 0s6 3.2 9 0 6-3.2 9 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M9 20c3-3.2 6-3.2 9 0s6 3.2 9 0 6-3.2 9 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path d="M9 34c3-3.2 6-3.2 9 0s6 3.2 9 0 6-3.2 9 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
    </svg>
  )
}
