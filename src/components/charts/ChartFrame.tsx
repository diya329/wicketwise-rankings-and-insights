import { ClientOnly } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

export function ChartSkeleton({ height }: { height: number }) {
  return (
    <div className="skeleton-shimmer w-full rounded-lg opacity-60" style={{ height }} aria-label="Loading chart" />
  );
}

/** Renders charts only after hydration (Recharts measures the DOM) with a shimmer placeholder. */
export function ChartBox({ height, children }: { height: number; children: ReactNode }) {
  return (
    <ClientOnly fallback={<ChartSkeleton height={height} />}>
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          {children as React.ReactElement}
        </ResponsiveContainer>
      </div>
    </ClientOnly>
  );
}

export function Panel({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title?: string;
  subtitle?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("panel p-4 md:p-5", className)}>
      {title ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold uppercase tracking-wide text-foreground">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
          {right}
        </div>
      ) : null}
      {children}
    </section>
  );
}
