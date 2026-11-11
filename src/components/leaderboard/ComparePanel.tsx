import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, Tooltip, Legend } from "recharts";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChartBox, Panel } from "../charts/ChartFrame";
import { CHART } from "../charts/ChartTooltip";
import { EmptyState } from "../app/DataError";
import { Provenance } from "../app/Provenance";

export interface CompareRow {
  label: string;
  a: number | null;
  b: number | null;
  fmt: (v: number | null) => string;
  better: "high" | "low";
}

export function ComparePanel({
  aName,
  bName,
  axes,
  rows,
  pickers,
}: {
  aName: string;
  bName: string | null;
  axes: { axis: string; a: number | null; b: number | null }[];
  rows: CompareRow[];
  pickers: ReactNode;
}) {
  return (
    <Panel
      title="Player comparison"
      subtitle="Percentile profile on the four score components, plus raw statistics side by side."
      right={<Provenance kind="calculated" />}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">{pickers}</div>
      {!bName ? (
        <EmptyState title="Pick a second player to compare" hint="Use the picker above or the compare icon in the table." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartBox height={300}>
            <RadarChart data={axes} outerRadius="72%">
              <PolarGrid stroke={CHART.grid} />
              <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name={aName} dataKey="a" stroke={CHART.pink} fill={CHART.pink} fillOpacity={0.3} strokeWidth={2} />
              <Radar name={bName} dataKey="b" stroke={CHART.steel} fill={CHART.steel} fillOpacity={0.18} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: "var(--color-popover)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(v: number) => `${Math.round(v)} pctl`}
              />
            </RadarChart>
          </ChartBox>
          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface">
                  <th className="px-3 py-2 text-left eyebrow">Metric</th>
                  <th className="px-3 py-2 text-right text-xs font-semibold text-primary">{aName}</th>
                  <th className="px-3 py-2 text-right text-xs font-semibold text-steel">{bName}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const win =
                    r.a == null || r.b == null || r.a === r.b
                      ? null
                      : (r.better === "high" ? r.a > r.b : r.a < r.b)
                        ? "a"
                        : "b";
                  return (
                    <tr key={r.label} className="border-b border-border/60 last:border-0">
                      <td className="px-3 py-2 text-xs text-muted-foreground">{r.label}</td>
                      <td className={cn("num px-3 py-2 text-right", win === "a" ? "font-semibold text-primary" : "text-foreground/80")}>
                        {r.fmt(r.a)}
                      </td>
                      <td className={cn("num px-3 py-2 text-right", win === "b" ? "font-semibold text-steel" : "text-foreground/80")}>
                        {r.fmt(r.b)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Panel>
  );
}
