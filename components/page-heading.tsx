export function PageHeading({
  index,
  zh,
  en,
  descZh,
  descEn,
}: {
  index: string
  zh: string
  en: string
  descZh?: string
  descEn?: string
}) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex items-stretch gap-5">
        <span className="font-serif text-6xl font-light leading-none text-foreground lg:text-7xl">{index}</span>
        <span className="w-px self-stretch bg-border" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight lg:text-3xl">{zh}</h1>
          <p className="mt-1 text-sm tracking-[0.25em] text-teal">{en}</p>
        </div>
      </div>
      {(descZh || descEn) && (
        <div className="max-w-xl text-pretty">
          {descZh && <p className="text-sm leading-relaxed text-foreground/85">{descZh}</p>}
          {descEn && <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{descEn}</p>}
        </div>
      )}
    </div>
  )
}
