import type { ReactNode } from "react";

export function PageHeader({
  index,
  eyebrow,
  title,
  description,
  children,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <div className="eyebrow flex items-center gap-2">
          <span className="text-gold">{index}</span>
          <span className="h-px w-6 bg-border" />
          {eyebrow}
        </div>
        <h1 className="mt-2 font-display text-3xl font-semibold uppercase leading-none tracking-wide text-foreground md:text-4xl">
          {title}
        </h1>
        {description ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  );
}

export function SectionTitle({ title, subtitle, right }: { title: string; subtitle?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-semibold uppercase tracking-wide text-foreground">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}
