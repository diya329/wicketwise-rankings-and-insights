import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, ShieldQuestion, Sparkles, Swords } from "lucide-react";
import { useState } from "react";
import { DataError } from "@/components/app/DataError";
import { PageHeader } from "@/components/app/PageHeader";
import { Provenance } from "@/components/app/Provenance";
import { RankBadge } from "@/components/app/RankBadge";
import { getDatasets, SOURCE_FILES, type Batter, type Bowler } from "@/lib/datasets";
import { fmt } from "@/lib/format";
import { batterNarrative, bowlerNarrative, selectTiers, TIERS, type Narrative, type TierDef } from "@/lib/shortlist";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/shortlist")({
  head: () => ({
    meta: [
      { title: "Auction Shortlist | WicketWise | RR Pressure Lab" },
      {
        name: "description",
        content: "Rule-based IPL 2027 auction shortlist in four priority tiers, with calculated pressure statistics, reasoning and risk factors.",
      },
      { property: "og:title", content: "Building the Next Champion Squad | WicketWise | RR Pressure Lab" },
      {
        property: "og:description",
        content: "Must Target, High Priority, Value Picks and Backup Options built from pressure-performance data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:site_name", content: "WicketWise" },
      { property: "og:url", content: "https://wicketwise-rankings-and-insights.lovable.app/shortlist" },
      { property: "og:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "WicketWise | RR Pressure Lab — IPL 2027 auction intelligence" },
      { name: "twitter:title", content: "Building the Next Champion Squad | WicketWise | RR Pressure Lab" },
      { name: "twitter:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://wicketwise-rankings-and-insights.lovable.app/shortlist" }],
  }),
  component: ShortlistPage,
});

const UNVERIFIED = [
  "Auction availability",
  "Base price",
  "Retention status",
  "Overseas status",
  "Squad vacancies",
  "Playing role & batting position",
];

const TIER_STYLE: Record<TierDef["id"], string> = {
  must: "border-gold/50",
  high: "border-primary/50",
  value: "border-steel/40",
  backup: "border-border",
};

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-surface/80 px-2.5 py-2">
      <div className="eyebrow text-[8.5px]">{label}</div>
      <div className="num mt-0.5 text-sm text-foreground">{value}</div>
    </div>
  );
}

function PlayerCard({
  tier,
  kind,
  id,
  name,
  rank,
  total,
  score,
  stats,
  sample,
  narrative,
  dual,
}: {
  tier: TierDef;
  kind: "Batter" | "Bowler";
  id: number;
  name: string;
  rank: number;
  total: number;
  score: number;
  stats: { label: string; value: string }[];
  sample: string;
  narrative: Narrative;
  dual: string | null;
}) {
  return (
    <article className={cn("panel flex flex-col overflow-hidden transition-shadow hover:shadow-glow", TIER_STYLE[tier.id])}>
      <header className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="flex items-start gap-3">
          <RankBadge rank={rank} />
          <div>
            <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-wide text-foreground">{name}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className={cn("num rounded px-1.5 py-0.5", kind === "Batter" ? "bg-primary/15 text-primary" : "bg-steel/15 text-steel")}>
                {kind === "Batter" ? "Batting" : "Bowling"} leaderboard #{rank} / {total}
              </span>
              <span className="num rounded border border-gold/40 px-1.5 py-0.5 text-gold">
                Priority {tier.letter} · {tier.label}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="eyebrow text-[8.5px]">Adj. score</div>
          <div className={cn("num text-2xl font-semibold", tier.id === "must" ? "text-gold-metallic" : "text-foreground")}>
            {fmt.score(score)}
          </div>
        </div>
      </header>

      {/* Calculated block */}
      <div className="border-t border-steel/20 bg-steel/[0.04] px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <Provenance kind="calculated" />
          <span className="num text-[10px] text-muted-foreground">{sample}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {stats.map((s) => (
            <StatCell key={s.label} {...s} />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span>
            Role: <span className="text-gold">requires verification</span>
          </span>
          {dual ? <span className="text-steel">{dual}</span> : null}
        </div>
      </div>

      {/* Recommendation block */}
      <div className="flex-1 space-y-3 border-t border-primary/20 bg-primary/[0.04] px-4 py-3">
        <Provenance kind="recommendation" />
        <div>
          <div className="eyebrow text-[9px]">Why valuable under pressure</div>
          <ul className="mt-1 space-y-1">
            {narrative.why.map((w) => (
              <li key={w} className="flex gap-2 text-xs leading-snug text-foreground/90">
                <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" /> {w}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="eyebrow text-[9px]">Potential squad contribution for RR</div>
          <p className="mt-1 flex gap-2 text-xs leading-snug text-foreground/90">
            <Swords className="mt-0.5 h-3 w-3 shrink-0 text-gold" />
            <span>
              {narrative.contribution} Fit with Rajasthan Royals depends on verified squad vacancies and role.
            </span>
          </p>
        </div>
        <div>
          <div className="eyebrow text-[9px]">Risk factors</div>
          <ul className="mt-1 space-y-1">
            {narrative.risks.map((r) => (
              <li key={r} className="flex gap-2 text-xs leading-snug text-muted-foreground">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-warning" /> {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <footer className="border-t border-border/60 px-4 py-2.5">
        <Link
          to={kind === "Batter" ? "/batting" : "/bowling"}
          search={{ player: id }}
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          Open full profile <ArrowUpRight className="h-3 w-3" />
        </Link>
      </footer>
    </article>
  );
}

function batterCard(b: Batter, tier: TierDef, total: number, cap: number | null, bowlerRank: number | undefined) {
  return (
    <PlayerCard
      key={`bat-${b.id}`}
      tier={tier}
      kind="Batter"
      id={b.id}
      name={b.player}
      rank={b.rank}
      total={total}
      score={b.adjusted}
      sample={`n = ${fmt.int(b.deliveries)} balls · ${fmt.int(b.matches)} matches${b.format ? ` · ${b.format}` : ""}`}
      stats={[
        { label: "Pressure SR", value: fmt.sr(b.sr) },
        { label: "Dismissal %", value: fmt.pct(b.dismissalRate, 2) },
        { label: "Boundary %", value: fmt.pct(b.boundaryRate) },
        { label: "SR retention", value: fmt.ratio(b.srRetention) },
      ]}
      narrative={batterNarrative(b, cap)}
      dual={bowlerRank ? `Also in bowling leaderboard (#${bowlerRank})` : null}
    />
  );
}

function bowlerCard(b: Bowler, tier: TierDef, total: number, cap: number | null, batterRank: number | undefined) {
  return (
    <PlayerCard
      key={`bowl-${b.id}`}
      tier={tier}
      kind="Bowler"
      id={b.id}
      name={b.player}
      rank={b.rank}
      total={total}
      score={b.adjusted}
      sample={`n = ${fmt.int(b.deliveries)} balls · ${fmt.int(b.matches)} matches`}
      stats={[
        { label: "Economy", value: fmt.econ(b.economy) },
        { label: "Wickets", value: `${fmt.int(b.wickets)} (${fmt.dec2(b.wkts6)}/6)` },
        { label: "Dot %", value: fmt.pct(b.dotRate) },
        { label: "Boundary %", value: fmt.pct(b.boundaryRate) },
      ]}
      narrative={bowlerNarrative(b, cap)}
      dual={batterRank ? `Also in batting leaderboard (#${batterRank})` : null}
    />
  );
}

function ShortlistPage() {
  const { batters, bowlers, methodology, errors } = getDatasets();
  const [show, setShow] = useState<"all" | "bat" | "bowl">("all");
  if (errors.batters) return <DataError file={SOURCE_FILES.batters} message={errors.batters} />;
  if (errors.bowlers) return <DataError file={SOURCE_FILES.bowlers} message={errors.bowlers} />;

  const bat = selectTiers(batters);
  const bowl = selectTiers(bowlers);
  const batRank = new Map(batters.map((b) => [b.id, b.rank]));
  const bowlRank = new Map(bowlers.map((b) => [b.id, b.rank]));
  const capB = methodology?.cap.batter ?? null;
  const capW = methodology?.cap.bowler ?? null;

  return (
    <div className="space-y-8">
      <PageHeader
        index="04"
        eyebrow="RR auction shortlist"
        title="Building the Next Champion Squad"
        description="A transparent, rule-based shortlist. Each card separates the calculated statistics (from the leaderboards) from the strategic recommendation (analyst interpretation). No player is picked on rank alone — tiers combine score, sample size and component balance."
      >
        <Provenance kind="recommendation" />
      </PageHeader>

      <div className="panel flex flex-col gap-4 border-gold/40 p-4 md:flex-row md:items-center">
        <ShieldQuestion className="h-6 w-6 shrink-0 text-gold" aria-hidden />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">Not in the supplied data — verify before bidding</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {UNVERIFIED.map((u) => (
              <span key={u} className="rounded-full border border-gold/30 bg-gold/5 px-2.5 py-0.5 text-[11px] text-gold">
                {u}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{methodology?.caution}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Tiers" className="flex flex-wrap gap-2">
          {TIERS.map((t) => (
            <a
              key={t.id}
              href={`#tier-${t.id}`}
              className="num rounded-full border border-border bg-surface px-3 py-1 text-[11px] text-muted-foreground hover:border-primary hover:text-foreground"
            >
              {t.letter} · {t.label}
            </a>
          ))}
        </nav>
        <div role="radiogroup" aria-label="Discipline" className="flex rounded-lg border border-border bg-surface p-0.5">
          {(
            [
              ["all", "All"],
              ["bat", "Batters"],
              ["bowl", "Bowlers"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              role="radio"
              aria-checked={show === v}
              onClick={() => setShow(v)}
              className={cn(
                "rounded-md px-3 py-1 text-xs transition-colors",
                show === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {TIERS.map((t) => {
        const cards = [
          ...(show !== "bowl" ? bat[t.id].map((b) => batterCard(b, t, batters.length, capB, bowlRank.get(b.id))) : []),
          ...(show !== "bat" ? bowl[t.id].map((b) => bowlerCard(b, t, bowlers.length, capW, batRank.get(b.id))) : []),
        ];
        return (
          <section key={t.id} id={`tier-${t.id}`} className="scroll-mt-20 space-y-4">
            <div className="flex flex-col gap-2 border-b border-border/70 pb-3 md:flex-row md:items-end md:justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "font-display flex h-10 w-10 items-center justify-center rounded-lg text-xl font-bold",
                    t.id === "must" ? "bg-gold-metallic text-gold-foreground" : "border border-primary/50 text-primary",
                  )}
                >
                  {t.letter}
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold uppercase tracking-wide">{t.label}</h2>
                  <p className="text-xs text-muted-foreground">{t.intent}</p>
                </div>
              </div>
              <p className="num max-w-xl text-[10.5px] leading-snug text-muted-foreground md:text-right">
                Rule: {t.criteria}
              </p>
            </div>
            {cards.length ? (
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{cards}</div>
            ) : (
              <p className="text-sm text-muted-foreground">No players meet this tier's rule.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
