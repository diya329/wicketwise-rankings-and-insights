import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock3, FileSpreadsheet, FileX2, Flame, ShieldAlert, TrendingDown, XCircle } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { DataError } from "@/components/app/DataError";
import { PageHeader } from "@/components/app/PageHeader";
import { Provenance } from "@/components/app/Provenance";
import { ChartBox, Panel } from "@/components/charts/ChartFrame";
import { CHART } from "@/components/charts/ChartTooltip";
import { getDatasets, sampleFactorFor, SOURCE_FILES, type IntegrityCheck, type WeightPart } from "@/lib/datasets";
import { TIERS } from "@/lib/shortlist";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "Methodology | WicketWise | RR Pressure Lab" },
      {
        name: "description",
        content: "Pressure definitions, eligibility rules, score weights, sample-size adjustment, limitations and assumptions behind the rankings.",
      },
      { property: "og:title", content: "Behind the Pressure Score | WicketWise | RR Pressure Lab" },
      {
        property: "og:description",
        content: "How batter and bowler adjusted pressure scores are built, verified and limited.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:site_name", content: "WicketWise" },
      { property: "og:url", content: "https://wicketwise-rankings-and-insights.lovable.app/methodology" },
      { property: "og:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "WicketWise | RR Pressure Lab — IPL 2027 auction intelligence" },
      { name: "twitter:title", content: "Behind the Pressure Score | WicketWise | RR Pressure Lab" },
      { name: "twitter:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://wicketwise-rankings-and-insights.lovable.app/methodology" }],
  }),
  component: MethodologyPage,
});

const RULE_ICONS = [Clock3, TrendingDown, Flame];
const SEG = ["bg-primary", "bg-gold", "bg-steel", "bg-chart-4"];

function WeightStack({ title, parts, text }: { title: string; parts: WeightPart<string>[]; text: string | null }) {
  const total = parts.reduce((a, p) => a + p.weight, 0);
  return (
    <Panel title={title} subtitle="Weights parsed directly from the methodology file — not edited by this app.">
      {parts.length ? (
        <>
          <div className="flex h-9 overflow-hidden rounded-lg">
            {parts.map((p, i) => (
              <div
                key={p.label}
                className={cn("num flex items-center justify-center text-xs font-semibold text-background", SEG[i % SEG.length])}
                style={{ width: `${(p.weight / (total || 1)) * 100}%` }}
                title={`${p.weight}% ${p.label}`}
              >
                {p.weight}%
              </div>
            ))}
          </div>
          <ul className="mt-4 space-y-2">
            {parts.map((p, i) => (
              <li key={p.label} className="flex items-center gap-3 text-sm">
                <span className={cn("h-2.5 w-2.5 rounded-sm", SEG[i % SEG.length])} />
                <span className="flex-1 capitalize text-foreground">{p.label} percentile</span>
                <span className="num text-muted-foreground">{p.weight}%</span>
              </li>
            ))}
          </ul>
          <p className={cn("num mt-3 text-[11px]", total === 100 ? "text-success" : "text-warning")}>
            Weights sum to {total}%
          </p>
        </>
      ) : (
        <p className="text-sm text-warning">Could not parse weights from the file; showing original text only.</p>
      )}
      <p className="mt-3 rounded-md border border-border bg-surface px-3 py-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
        {text ?? "—"}
      </p>
    </Panel>
  );
}

function Check({ label, n, of }: { label: string; n: number; of: number }) {
  const ok = n === of;
  return (
    <div className="flex items-center gap-2 text-xs">
      {ok ? <CheckCircle2 className="h-4 w-4 text-success" /> : <XCircle className="h-4 w-4 text-warning" />}
      <span className="flex-1 text-muted-foreground">{label}</span>
      <span className="num text-foreground">
        {n}/{of}
      </span>
    </div>
  );
}

function IntegrityBlock({ title, c }: { title: string; c: IntegrityCheck | null }) {
  return (
    <div className="rounded-lg border border-border bg-surface/70 p-3">
      <div className="eyebrow mb-2">{title}</div>
      {c ? (
        <div className="space-y-1.5">
          <Check label="Meet eligibility rule" n={c.eligible} of={c.rows} />
          <Check label="Raw score = weighted percentiles" n={c.rawMatches} of={c.rows} />
          <Check label="Adjusted = raw × sample factor" n={c.adjustedMatches} of={c.rows} />
        </div>
      ) : (
        <p className="text-xs text-warning">Not verifiable — methodology could not be parsed.</p>
      )}
    </div>
  );
}

function MethodologyPage() {
  const { batters, bowlers, methodology: m, errors, integrity, warnings } = getDatasets();
  if (!m) return <DataError file={SOURCE_FILES.methodology} message={errors.methodology ?? "Unknown error"} />;

  const capB = m.cap.batter;
  const capW = m.cap.bowler;
  const curve =
    capB && capW
      ? Array.from({ length: 23 }, (_, i) => {
          const d = 60 + i * 15;
          return {
            d,
            batter: +sampleFactorFor(d, capB).toFixed(4),
            bowler: +sampleFactorFor(d, capW).toFixed(4),
          };
        })
      : [];

  const files = [
    { name: SOURCE_FILES.batters, rows: batters.length, err: errors.batters },
    { name: SOURCE_FILES.bowlers, rows: bowlers.length, err: errors.bowlers },
    { name: SOURCE_FILES.methodology, rows: m.items.length, err: errors.methodology },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        index="05"
        eyebrow="Methodology"
        title="Behind the Pressure Score"
        description="Every definition on this page is read from the supplied methodology file. Verification checks recompute each player's score from the leaderboard columns."
      />

      {/* Data scope */}
      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Data scope">
          <p className="font-display text-2xl font-semibold uppercase leading-tight text-gold-metallic">{m.scope}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Percentiles are relative to the eligible pool in each leaderboard, so a score compares a player with the other
            {" "}{batters.length} batters or {bowlers.length} bowlers — not with all cricketers.
          </p>
        </Panel>
        <Panel title="Source files" right={<Provenance kind="calculated" compact />}>
          <ul className="space-y-2">
            {files.map((f) => (
              <li key={f.name} className="flex items-center gap-3 rounded-lg border border-border bg-surface/60 px-3 py-2">
                <FileSpreadsheet className={cn("h-4 w-4", f.err ? "text-destructive" : "text-success")} />
                <span className="num flex-1 truncate text-xs text-foreground">{f.name}</span>
                <span className="num text-[11px] text-muted-foreground">{f.err ? "failed" : `${f.rows} rows loaded`}</span>
              </li>
            ))}
            <li className="flex items-center gap-3 rounded-lg border border-dashed border-border px-3 py-2">
              <FileX2 className="h-4 w-4 text-muted-foreground" />
              <span className="num flex-1 truncate text-xs text-muted-foreground">Ball-by-ball pressure delivery file</span>
              <span className="text-[11px] text-warning">not supplied</span>
            </li>
          </ul>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Without the delivery-level file, this platform shows no over-by-over, phase-split, venue, opposition or
            match-situation breakdowns. All figures are player-level totals from the leaderboards.
          </p>
          {warnings.length ? <p className="mt-2 text-[11px] text-warning">{warnings.length} row warning(s) during parsing.</p> : null}
        </Panel>
      </section>

      {/* Pressure categories */}
      <section>
        <h2 className="mb-4 font-display text-lg font-semibold uppercase tracking-wide">What counts as a pressure delivery</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {m.pressureRules.map((r, i) => {
            const Icon = RULE_ICONS[i] ?? Flame;
            return (
              <div key={r.label} className="panel relative overflow-hidden p-5">
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
                <Icon className="h-6 w-6 text-primary" aria-hidden />
                <div className="eyebrow mt-4">{r.label}</div>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">{r.text}</p>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          The file lists three rules but does not state how they combine; this app assumes a delivery meeting any one rule counts.
        </p>
      </section>

      {/* Eligibility */}
      <section className="grid gap-4 lg:grid-cols-3">
        <Panel title="Eligibility" className="lg:col-span-1">
          <div className="flex items-end gap-6">
            <div>
              <div className="num text-4xl font-semibold text-gold">{m.eligibility.minDeliveries ?? "—"}</div>
              <div className="eyebrow">min. pressure deliveries</div>
            </div>
            <div>
              <div className="num text-4xl font-semibold text-gold">{m.eligibility.minMatches ?? "—"}</div>
              <div className="eyebrow">min. matches</div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{m.eligibility.text}</p>
        </Panel>
        <Panel title="Verification against the leaderboards" className="lg:col-span-2" right={<Provenance kind="calculated" compact />}>
          <div className="grid gap-3 sm:grid-cols-2">
            <IntegrityBlock title="Batters" c={integrity.batters} />
            <IntegrityBlock title="Bowlers" c={integrity.bowlers} />
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            Each check recomputes the score from the percentile columns using the weights and cap shown below (tolerance 0.01).
          </p>
        </Panel>
      </section>

      {/* Score breakdown */}
      <section className="grid gap-4 lg:grid-cols-2">
        <WeightStack title="Batter pressure score" parts={m.batterWeights} text={m.batterScoreText} />
        <WeightStack title="Bowler pressure score" parts={m.bowlerWeights} text={m.bowlerScoreText} />
      </section>

      {/* Sample adjustment */}
      <Panel title="Sample-size adjustment" subtitle="Smaller samples are discounted so short hot streaks carry less weight than long records.">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-3">
            <p className="rounded-md border border-border bg-surface px-3 py-3 font-mono text-xs leading-relaxed text-foreground">
              {m.sampleText}
            </p>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li>
                · At {m.eligibility.minDeliveries ?? 60} deliveries a batter keeps{" "}
                <span className="num text-foreground">{capB ? (sampleFactorFor(m.eligibility.minDeliveries ?? 60, capB) * 100).toFixed(1) : "—"}%</span>{" "}
                of the raw score; a bowler keeps{" "}
                <span className="num text-foreground">{capW ? (sampleFactorFor(m.eligibility.minDeliveries ?? 60, capW) * 100).toFixed(1) : "—"}%</span>.
              </li>
              <li>· At or beyond the cap ({capB ?? "—"} batter / {capW ?? "—"} bowler) the factor is 1.0 — no discount.</li>
              <li>· The minimum possible factor is 0.75, so even tiny samples keep three quarters of their raw score.</li>
            </ul>
          </div>
          {curve.length ? (
            <ChartBox height={240}>
              <LineChart data={curve} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="d" tickLine={false} />
                <YAxis domain={[0.75, 1]} ticks={[0.75, 0.8, 0.85, 0.9, 0.95, 1]} tickFormatter={(v: number) => v.toFixed(2)} tickLine={false} width={44} />
                <Tooltip
                  contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }}
                  labelFormatter={(v) => `${v} pressure deliveries`}
                  formatter={(v: number, n: string) => [v.toFixed(3), `${n} factor`]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="batter" stroke={CHART.pink} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="bowler" stroke={CHART.steel} strokeWidth={2} dot={false} />
              </LineChart>
            </ChartBox>
          ) : null}
        </div>
      </Panel>

      {/* Provenance & shortlist rules */}
      <Panel title="Calculated statistics vs strategic recommendations">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-steel/30 bg-steel/5 p-4">
            <Provenance kind="calculated" />
            <p className="mt-2 text-sm text-foreground">
              Values read from the leaderboards (scores, rates, samples, percentiles) or computed directly from them
              (medians, counts, correlations, totals). Reproducible from the files.
            </p>
          </div>
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
            <Provenance kind="recommendation" />
            <p className="mt-2 text-sm text-foreground">
              Shortlist tiers, “why valuable”, squad-contribution and risk notes. These are rule-based interpretations of the
              statistics and should be challenged by scouts and coaches.
            </p>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                <th className="px-3 py-2 text-left eyebrow">Tier</th>
                <th className="px-3 py-2 text-left eyebrow">Selection rule (applied in rank order, 3 per discipline)</th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map((t) => (
                <tr key={t.id} className="border-b border-border/60 last:border-0">
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-foreground">
                    {t.letter} · {t.label}
                  </td>
                  <td className="num px-3 py-2 text-xs text-muted-foreground">{t.criteria}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {/* Limitations & assumptions */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Panel title="Limitations">
          <ul className="space-y-2 text-sm text-foreground/90">
            {[
              m.caution ?? "",
              "No delivery-level data was supplied, so phase, venue, opposition, bowler-type and match-situation splits are not available.",
              "IPL and T20I matches are pooled; the files do not separate IPL-only performance for every player.",
              "The batter file's format label (T20 / T20I) is shown as supplied; its exact meaning is not defined in the methodology.",
              "Percentiles are relative to the eligible pool and shift if the pool changes.",
              "No player role, team, nationality, age, fitness or auction data is included.",
            ]
              .filter(Boolean)
              .map((l) => (
                <li key={l} className="flex gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" /> {l}
                </li>
              ))}
          </ul>
        </Panel>
        <Panel title="Assumptions">
          <ul className="space-y-2 text-sm text-foreground/90">
            {[
              "The supplied leaderboards are complete and correct for the stated scope.",
              "Rank is the order of the supplied adjusted score; ties keep file order. Filters never re-rank players.",
              "“Inverse” components mean a lower raw value (economy, dismissal rate, boundaries conceded) earns a higher percentile.",
              "Bowler boundary rate is read as boundaries conceded per pressure delivery.",
              "Shortlist thresholds (top 10% / 25%, sample and match minimums) are analyst choices, shown in full above.",
            ].map((l) => (
              <li key={l} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-steel" /> {l}
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      <Panel title="Methodology file, verbatim" subtitle={SOURCE_FILES.methodology}>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <tbody>
              {m.items.map((i) => (
                <tr key={i.item} className="border-b border-border/60 last:border-0">
                  <td className="whitespace-nowrap px-3 py-2 align-top text-xs font-medium text-gold">{i.item}</td>
                  <td className="px-3 py-2 text-xs text-foreground/85">{i.definition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
