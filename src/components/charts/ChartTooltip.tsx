import type { ReactNode } from "react";

export interface TooltipRow {
  label: string;
  value: string;
  accent?: boolean;
}

export function TooltipCard({ title, sub, rows }: { title: ReactNode; sub?: ReactNode; rows: TooltipRow[] }) {
  return (
    <div className="min-w-48 rounded-lg border border-border bg-popover/95 px-3 py-2.5 shadow-xl backdrop-blur">
      <div className="text-sm font-semibold text-foreground">{title}</div>
      {sub ? <div className="eyebrow mt-0.5">{sub}</div> : null}
      <div className="mt-2 space-y-1">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">{r.label}</span>
            <span className={r.accent ? "num font-semibold text-gold" : "num text-foreground"}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Recharts passes `payload` with the hovered datum; this unwraps it safely. */
export function datumOf<T>(props: { active?: boolean | undefined; payload?: readonly { payload?: unknown }[] | undefined }): T | null {
  if (!props.active || !props.payload?.length) return null;
  return (props.payload[0]?.payload as T) ?? null;
}

export const CHART = {
  pink: "var(--color-primary)",
  gold: "var(--color-gold)",
  steel: "var(--color-steel)",
  teal: "var(--color-chart-4)",
  muted: "var(--color-muted-foreground)",
  grid: "oklch(1 0 0 / 0.06)",
  faint: "oklch(0.66 0.22 357 / 0.28)",
};
