"use client"

import { useEffect, useState, type ReactNode } from "react"

export function ChartMount({ children, className }: { children: ReactNode; className: string }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return <div className={className}>{mounted ? children : null}</div>
}
