import type { ReactNode } from "react";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Provenance } from "../app/Provenance";
import { PercentileBar } from "../app/PercentileBar";
import { RankBadge } from "../app/RankBadge";

export interface ProfileStat {
  label: string;
  value: string;
  sub?: string;
}

export function ProfilePanel({
  player,
  rank,
  total,
  discipline,
  adjusted,
  raw,
  factor,
  deliveries,
  matches,
  cap,
  stats,
  components,
  tags,
}: {
  player: string;
  rank: number;
  total: number;
  discipline: string;
  adjusted: number;
  raw: number | null;
  factor: number | null;
  deliveries: number | null;
  matches: number | null;
  cap: number | null;
  stats: ProfileStat[];
  components: { label: string; pct: number | null; weight: number | null; detail: string }[];
  tags?: ReactNode;
}) {
  const discounted = factor != null && factor < 0.9999;
  return (
    <section
      aria-label={`${player} profile`}
      className={cn("panel relative overflow-hidden p-5", rank === 1 ? "border-gold/40" : "border-primary/40")}
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <RankBadge rank={rank} size="lg" />
          <div>
            <div className="eyebrow">
              {discipline} profile · rank {rank} of {total}
            </div>
            <h3 className="mt-1 font-display text-2xl font-semibold uppercase leading-none tracking-wide text-foreground">
              {player}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <Provenance kind="calculated" />
              <Provenance kind="verify" className="normal-case" />
              {tags}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="eyebrow">Adjusted pressure score</div>
          <div className={cn("num text-4xl font-semibold leading-tight", rank === 1 ? "text-gold-metallic" : "text-foreground")}>
            {fmt.score(adjusted)}
          </div>
          <div className="num text-[11px] text-muted-foreground">
            raw {fmt.score(raw)} × sample {factor == null ? "—" : factor.toFixed(3)}
          </div>
        </div>
      </div>

      <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-border/70 bg-surface/70 px-3 py-2.5">
            <div className="eyebrow text-[9px]">{s.label}</div>
            <div className="num mt-1 text-lg font-medium text-foreground">{s.value}</div>
            {s.sub ? <div className="text-[10px] text-muted-foreground">{s.sub}</div> : null}
          </div>
        ))}
      </div>

      <div className="relative mt-5 grid gap-4 md:grid-cols-[1fr_220px]">
        <div className="space-y-3">
          <div className="eyebrow">Score components (percentile among eligible players)</div>
          {components.map((c) => (
            <PercentileBar key={c.label} label={c.label} pct={c.pct} weight={c.weight} detail={c.detail} />
          ))}
        </div>
        <div className="rounded-lg border border-border/70 bg-surface/70 p-3">
          <div className="eyebrow">Sample size</div>
          <div className="num mt-2 text-2xl text-foreground">{fmt.int(deliveries)}</div>
          <div className="text-xs text-muted-foreground">pressure deliveries in {fmt.int(matches)} matches</div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full", discounted ? "bg-warning" : "bg-success")}
              style={{ width: `${cap && deliveries ? Math.min(100, (deliveries / cap) * 100) : 0}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
            {discounted
              ? `Below the ${cap ?? "—"}-delivery cap, so the raw score is discounted by ${(100 - (factor ?? 1) * 100).toFixed(1)}%.`
              : `At or above the ${cap ?? "—"}-delivery cap — no sample discount.`}
          </p>
        </div>
      </div>
    </section>
  );
}
