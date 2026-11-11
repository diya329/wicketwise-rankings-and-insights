import { Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Filters {
  q: string;
  minDeliveries: number;
  minMatches: number;
  format: string;
  showAll: boolean;
}

function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow whitespace-nowrap text-[9px]">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-border bg-surface p-0.5">
        {options.map((o) => (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={o.value === value}
            onClick={() => onChange(o.value)}
            className={cn(
              "num whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] transition-colors",
              o.value === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FilterBar({
  filters,
  onChange,
  deliveryOptions,
  matchOptions,
  formats,
  count,
  total,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  deliveryOptions: number[];
  matchOptions: number[];
  formats?: string[];
  count: number;
  total: number;
}) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...filters, [k]: v });
  return (
    <div className="panel flex flex-col gap-3 p-3 xl:flex-row xl:items-center">
      <div className="relative xl:w-64">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={filters.q}
          onChange={(e) => set("q", e.target.value)}
          placeholder="Filter by player name"
          aria-label="Filter by player name"
          className="h-9 w-full rounded-lg border border-input bg-surface pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SlidersHorizontal className="hidden h-4 w-4 text-muted-foreground xl:block" aria-hidden />
        <Segmented
          label="Min. balls"
          value={filters.minDeliveries}
          options={deliveryOptions.map((v) => ({ value: v, label: `${v}+` }))}
          onChange={(v) => set("minDeliveries", v)}
        />
        <Segmented
          label="Min. matches"
          value={filters.minMatches}
          options={matchOptions.map((v) => ({ value: v, label: `${v}+` }))}
          onChange={(v) => set("minMatches", v)}
        />
        {formats && formats.length > 1 ? (
          <Segmented
            label="Format (source label)"
            value={filters.format}
            options={[{ value: "all", label: "All" }, ...formats.map((f) => ({ value: f, label: f }))]}
            onChange={(v) => set("format", v)}
          />
        ) : null}
      </div>
      <div className="flex items-center gap-3 xl:ml-auto">
        <span className="num text-[11px] text-muted-foreground">
          <span className="text-foreground">{count}</span> / {total} players
        </span>
        <Segmented
          label="Table"
          value={filters.showAll ? "all" : "top"}
          options={[
            { value: "top", label: "Top 10" },
            { value: "all", label: "All" },
          ]}
          onChange={(v) => set("showAll", v === "all")}
        />
      </div>
    </div>
  );
}
