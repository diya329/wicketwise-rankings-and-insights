import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpenText, CircleDot, Crown, Database, Sparkles, TrendingUp, Users } from "lucide-react";
import heroImg from "@/assets/hero-stadium.jpg";
import { DataError } from "@/components/app/DataError";
import { KpiCard } from "@/components/app/KpiCard";
import { Provenance } from "@/components/app/Provenance";
import { RankBadge } from "@/components/app/RankBadge";
import { Panel } from "@/components/charts/ChartFrame";
import { RankingBars } from "@/components/charts/RankingBars";
import { Button } from "@/components/ui/button";
import { getDatasets, SOURCE_FILES } from "@/lib/datasets";
import { fmt } from "@/lib/format";
import { overviewStats } from "@/lib/insights";
import { selectTiers, TIERS } from "@/lib/shortlist";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WicketWise | RR Pressure Lab" },
      {
        name: "description",
        content: "Executive overview of pressure-performance rankings for batters and bowlers, built for the Rajasthan Royals IPL 2027 auction.",
      },
      { property: "og:title", content: "WicketWise | RR Pressure Lab — The Science of Performing Under Pressure" },
      {
        property: "og:description",
        content: "Who delivers when the game is on the line? WicketWise pressure rankings of batters and bowlers for the IPL 2027 auction.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:site_name", content: "WicketWise" },
      { property: "og:url", content: "https://wicketwise-rankings-and-insights.lovable.app" },
      { property: "og:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "WicketWise | RR Pressure Lab — IPL 2027 auction intelligence" },
      { name: "twitter:title", content: "WicketWise | RR Pressure Lab — The Science of Performing Under Pressure" },
      { name: "twitter:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://wicketwise-rankings-and-insights.lovable.app" }],
  }),
  component: Overview,
});

function Overview() {
  const { batters, bowlers, methodology, errors } = getDatasets();
  const navigate = useNavigate();
  if (errors.batters) return <DataError file={SOURCE_FILES.batters} message={errors.batters} />;
  if (errors.bowlers) return <DataError file={SOURCE_FILES.bowlers} message={errors.bowlers} />;

  const s = overviewStats(batters, bowlers);
  const batTiers = selectTiers(batters);
  const bowlTiers = selectTiers(bowlers);
  const top5Bat = batters.slice(0, 5);
  const top5Bowl = bowlers.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border">
        <img
          src={heroImg}
          alt="Floodlit cricket stadium at night"
          width={1920}
          height={800}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-hero-fade" />
        <div className="absolute inset-0 grid-lines opacity-40" />
        <div className="relative px-6 py-10 md:px-10 md:py-14">
          <div className="eyebrow flex items-center gap-2 text-gold">
            <span className="h-px w-8 bg-gold" /> 01 · Executive overview
          </div>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold uppercase leading-[0.95] tracking-wide text-foreground md:text-5xl">
            The Science of Performing <span className="text-gold-metallic">Under Pressure</span>
          </h1>
          <p className="mt-5 max-w-xl border-l-2 border-primary pl-4 text-base leading-relaxed text-foreground/90 md:text-lg">
            “Great players perform. Elite players deliver when the game is on the line.”
          </p>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Pressure reveals champions. Data identifies them. — {methodology?.scope ?? "Scope unavailable"}.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="lg">
              <Link to="/shortlist">
                Open auction shortlist <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="gold" size="lg">
              <Link to="/methodology">
                <BookOpenText /> How the score works
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section aria-label="Key figures" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold uppercase tracking-wide">At a glance</h2>
          <Provenance kind="calculated" />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <KpiCard icon={Users} label="Eligible batters" value={s.batterCount} sub={`≥${methodology?.eligibility.minDeliveries ?? "—"} pressure balls, ≥${methodology?.eligibility.minMatches ?? "—"} matches`} />
          <KpiCard icon={CircleDot} label="Eligible bowlers" value={s.bowlerCount} sub="same eligibility rule" />
          <KpiCard
            icon={Database}
            label="Pressure deliveries"
            value={<span className="text-2xl">{fmt.int(s.batterDeliveries)}<span className="mx-1 text-muted-foreground">/</span>{fmt.int(s.bowlerDeliveries)}</span>}
            sub="faced by eligible batters / bowled by eligible bowlers. Sums of leaderboard samples — the full delivery file was not supplied."
          />
          <KpiCard
            icon={Crown}
            highlight="gold"
            label="Top-rated batter"
            value={<span className="text-2xl">{s.topBatter?.player ?? "—"}</span>}
            sub={s.topBatter ? `Score ${fmt.score(s.topBatter.adjusted)} · n=${fmt.int(s.topBatter.deliveries)} balls` : undefined}
          />
          <KpiCard
            icon={Crown}
            highlight="gold"
            label="Top-rated bowler"
            value={<span className="text-2xl">{s.topBowler?.player ?? "—"}</span>}
            sub={s.topBowler ? `Score ${fmt.score(s.topBowler.adjusted)} · n=${fmt.int(s.topBowler.deliveries)} balls` : undefined}
          />
        </div>
      </section>

      {/* Top 5 charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Top 5 pressure batters"
          subtitle="Adjusted pressure score. Click a bar to open the profile."
          right={<Provenance kind="calculated" compact />}
        >
          <RankingBars
            data={top5Bat.map((b) => ({
              id: b.id,
              name: b.player,
              value: b.adjusted,
              rank: b.rank,
              tip: [
                { label: "Pressure SR", value: fmt.sr(b.sr) },
                { label: "Dismissal rate", value: fmt.pct(b.dismissalRate, 2) },
                { label: "Sample", value: `${fmt.int(b.deliveries)} balls · ${fmt.int(b.matches)} mat` },
              ],
            }))}
            onSelect={(id) => navigate({ to: "/batting", search: { player: id } })}
            valueFmt={fmt.score}
          />
        </Panel>
        <Panel
          title="Top 5 pressure bowlers"
          subtitle="Adjusted pressure score. Click a bar to open the profile."
          right={<Provenance kind="calculated" compact />}
        >
          <RankingBars
            data={top5Bowl.map((b) => ({
              id: b.id,
              name: b.player,
              value: b.adjusted,
              rank: b.rank,
              tip: [
                { label: "Economy", value: fmt.econ(b.economy) },
                { label: "Wickets", value: fmt.int(b.wickets) },
                { label: "Sample", value: `${fmt.int(b.deliveries)} balls · ${fmt.int(b.matches)} mat` },
              ],
            }))}
            onSelect={(id) => navigate({ to: "/bowling", search: { player: id } })}
            valueFmt={fmt.score}
          />
        </Panel>
      </div>

      {/* Batting vs bowling */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Panel
          title="Batting vs bowling"
          subtitle="How the two eligible pools compare."
          right={<Provenance kind="calculated" compact />}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 text-left eyebrow">Measure</th>
                <th className="py-2 text-right text-xs font-semibold text-primary">Batting</th>
                <th className="py-2 text-right text-xs font-semibold text-steel">Bowling</th>
              </tr>
            </thead>
            <tbody className="num">
              {[
                ["Eligible players", fmt.int(s.batterCount), fmt.int(s.bowlerCount)],
                ["Median adjusted score", fmt.score(s.medianBatScore), fmt.score(s.medianBowlScore)],
                ["Median sample (balls)", fmt.int(s.medianBatDeliveries), fmt.int(s.medianBowlDeliveries)],
                ["Scores discounted for sample", `${s.batReduced}`, `${s.bowlReduced}`],
                ["Sample size ↔ score correlation", fmt.dec2(s.batSampleVsScore), fmt.dec2(s.bowlSampleVsScore)],
                ["Key-pair correlation", `${fmt.dec2(s.srVsDismissal)} SR↔dism.`, `${fmt.dec2(s.econVsWickets)} econ↔wkts`],
              ].map(([l, a, b]) => (
                <tr key={l} className="border-b border-border/50 last:border-0">
                  <td className="py-2 font-sans text-xs text-muted-foreground">{l}</td>
                  <td className="py-2 text-right text-foreground">{a}</td>
                  <td className="py-2 text-right text-foreground">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="Key analytical discoveries" right={<Provenance kind="calculated" compact />}>
          <ol className="space-y-3">
            {[
              {
                h: `${s.fasterUnderPressure} of ${s.batterCount} batters score faster under pressure`,
                d: `Median pressure strike rate is ${fmt.sr(s.medianPressureSr)} vs a median overall strike rate of ${fmt.sr(s.medianOverallSr)}.`,
              },
              {
                h: "Elite batters win on boundaries",
                d: `The top 10 batters average a ${fmt.pct(s.top10BoundaryRate)} boundary rate, against a pool median of ${fmt.pct(s.medianBoundaryRate)}.`,
              },
              {
                h: "Control and wicket-taking are separate skills",
                d: `Pressure economy and wickets per six balls are almost uncorrelated (r = ${fmt.dec2(s.econVsWickets)}). Being cheap under pressure does not predict taking wickets, or the reverse.`,
              },
              {
                h: "Sample size changes the picture",
                d: s.biggestDrop
                  ? `${s.batReduced + s.bowlReduced} scores are discounted for small samples. Largest effect: ${s.biggestDrop.r.player}, ${fmt.score(s.biggestDrop.r.raw)} raw → ${fmt.score(s.biggestDrop.r.adjusted)} adjusted.`
                  : "No sample discounts applied.",
              },
              {
                h: `${s.dual.length} players qualify in both leaderboards`,
                d: `Only ${s.dualStrong.length} score 55+ in both: ${s.dualStrong.map((d) => d.batter.player).join(", ") || "none"}.`,
              },
            ].map((x, i) => (
              <li key={x.h} className="flex gap-3">
                <span className="num mt-0.5 text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="text-sm font-medium text-foreground">{x.h}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{x.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      {/* Strategy summary */}
      <Panel
        className="border-primary/40"
        title="Auction strategy summary"
        subtitle="Rule-based tiers built on the statistics above. Availability, price, retention, overseas status and squad needs are not in the data and must be verified."
        right={<Provenance kind="recommendation" />}
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {TIERS.map((t) => (
            <div key={t.id} className="rounded-lg border border-border bg-surface/70 p-4">
              <div className="flex items-center gap-2">
                <span className="num flex h-6 w-6 items-center justify-center rounded bg-primary/15 text-xs font-semibold text-primary">
                  {t.letter}
                </span>
                <span className="font-display text-sm font-semibold uppercase tracking-wide">{t.label}</span>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{t.intent}</p>
              <ul className="mt-3 space-y-1.5">
                {[...batTiers[t.id].map((p) => ({ p, k: "BAT" })), ...bowlTiers[t.id].map((p) => ({ p, k: "BOWL" }))].map(({ p, k }) => (
                  <li key={`${k}-${p.id}`} className="flex items-center gap-2 text-xs">
                    <RankBadge rank={p.rank} size="sm" />
                    <span className="flex-1 truncate text-foreground">{p.player}</span>
                    <span className={k === "BAT" ? "num text-[9px] text-primary" : "num text-[9px] text-steel"}>{k}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button asChild variant="hero">
            <Link to="/shortlist">
              <Sparkles /> See full reasoning & risks
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/batting">
              <TrendingUp /> Explore batting
            </Link>
          </Button>
        </div>
      </Panel>
    </div>
  );
}
