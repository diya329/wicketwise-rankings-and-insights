import { ArrowDown, ArrowUp, ArrowUpDown, GitCompareArrows } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import type { Num } from "@/lib/datasets";
import type { MetricDef } from "@/lib/metrics";
import { cn } from "@/lib/utils";
import { RankBadge } from "../app/RankBadge";
import { EmptyState } from "../app/DataError";

export interface TableRow {
  id: number;
  player: string;
  rank: number;
  deliveries: Num;
  matches: Num;
  sampleFactor: Num;
}

export function LeaderTable<T extends TableRow>({
  rows,
  metrics,
  selectedId,
  compareId,
  onSelect,
  onCompare,
  limit,
  badge,
  emptyHint,
}: {
  rows: T[];
  metrics: MetricDef<T>[];
  selectedId: number | null;
  compareId: number | null;
  onSelect: (id: number) => void;
  onCompare: (id: number) => void;
  limit: number | null;
  badge?: (r: T) => ReactNode;
  emptyHint?: string;
}) {
  const [sortKey, setSortKey] = useState<string>("rank");
  const [dir, setDir] = useState<"asc" | "desc">("asc");

  const sorted = useMemo(() => {
    if (sortKey === "rank") {
      const list = [...rows].sort((a, b) => a.rank - b.rank);
      return dir === "asc" ? list : list.reverse();
    }
    const m = metrics.find((x) => x.key === sortKey);
    if (!m) return rows;
    return [...rows].sort((a, b) => {
      const va = m.get(a);
      const vb = m.get(b);
      if (va == null && vb == null) return a.rank - b.rank;
      if (va == null) return 1;
      if (vb == null) return -1;
      return (dir === "asc" ? va - vb : vb - va) || a.rank - b.rank;
    });
  }, [rows, metrics, sortKey, dir]);

  const visible = limit ? sorted.slice(0, limit) : sorted;

  const toggle = (key: string, better?: "high" | "low") => {
    if (sortKey === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setDir(key === "rank" ? "asc" : better === "low" ? "asc" : "desc");
    }
  };

  const SortIcon = ({ k }: { k: string }) =>
    sortKey !== k ? (
      <ArrowUpDown className="h-3 w-3 opacity-40" />
    ) : dir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );

  if (!rows.length)
    return <EmptyState title="No players match these filters" hint={emptyHint ?? "Loosen the search or sample-size filters."} />;

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[860px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left">
            <th className="sticky left-0 z-10 bg-surface px-3 py-2.5">
              <button onClick={() => toggle("rank")} className="eyebrow flex items-center gap-1 hover:text-foreground">
                Rank <SortIcon k="rank" />
              </button>
            </th>
            <th className="px-3 py-2.5 eyebrow">Player · sample</th>
            {metrics.map((m) => (
              <th key={m.key} className="px-3 py-2.5 text-right" title={m.hint ? `${m.label} — ${m.hint}` : m.label}>
                <button
                  onClick={() => toggle(m.key, m.better)}
                  className={cn(
                    "eyebrow ml-auto flex items-center gap-1 whitespace-nowrap hover:text-foreground",
                    sortKey === m.key && "text-foreground",
                  )}
                >
                  {m.short} <SortIcon k={m.key} />
                </button>
              </th>
            ))}
            <th className="px-3 py-2.5 text-right eyebrow">Compare</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => {
            const selected = r.id === selectedId;
            const comparing = r.id === compareId;
            return (
              <tr
                key={r.id}
                onClick={() => onSelect(r.id)}
                aria-selected={selected}
                className={cn(
                  "cursor-pointer border-b border-border/60 transition-colors last:border-0",
                  selected
                    ? "bg-primary/12 shadow-[inset_3px_0_0_var(--color-primary)]"
                    : comparing
                      ? "bg-steel/8 shadow-[inset_3px_0_0_var(--color-steel)]"
                      : "hover:bg-accent/50",
                )}
              >
                <td className={cn("sticky left-0 z-10 px-3 py-2.5", selected ? "bg-[color-mix(in_oklab,var(--color-primary)_12%,var(--color-background))]" : "bg-background")}>
                  <RankBadge rank={r.rank} size="sm" />
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cn("font-medium", r.rank === 1 ? "text-gold" : "text-foreground")}>{r.player}</span>
                    {badge?.(r)}
                  </div>
                  <div className="num mt-0.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    n={r.deliveries ?? "—"} balls · {r.matches ?? "—"} mat
                    {r.sampleFactor != null && r.sampleFactor < 0.9999 ? (
                      <span className="rounded bg-warning/15 px-1 text-warning" title="Score discounted for smaller sample">
                        ×{r.sampleFactor.toFixed(3)}
                      </span>
                    ) : null}
                  </div>
                </td>
                {metrics.map((m) => (
                  <td
                    key={m.key}
                    className={cn(
                      "num px-3 py-2.5 text-right",
                      m.key === "adjusted" ? "font-semibold text-foreground" : "text-foreground/85",
                    )}
                  >
                    {m.fmt(m.get(r))}
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCompare(r.id);
                    }}
                    aria-label={`Compare ${r.player}`}
                    disabled={selected}
                    className={cn(
                      "inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors disabled:opacity-30",
                      comparing ? "border-steel bg-steel/20 text-steel" : "border-border text-muted-foreground hover:border-steel hover:text-steel",
                    )}
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
