import { createFileRoute } from "@tanstack/react-router";
import { Activity, Gauge, ShieldCheck, Users, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { DataError } from "@/components/app/DataError";
import { KpiCard } from "@/components/app/KpiCard";
import { PageHeader } from "@/components/app/PageHeader";
import { Provenance } from "@/components/app/Provenance";
import { Panel } from "@/components/charts/ChartFrame";
import { PressureScatter } from "@/components/charts/PressureScatter";
import { RankingBars } from "@/components/charts/RankingBars";
import { ComparePanel } from "@/components/leaderboard/ComparePanel";
import { FilterBar, type Filters } from "@/components/leaderboard/FilterBar";
import { LeaderTable } from "@/components/leaderboard/LeaderTable";
import { PlayerPicker } from "@/components/leaderboard/PlayerPicker";
import { ProfilePanel } from "@/components/leaderboard/ProfilePanel";
import { getDatasets, SOURCE_FILES, type Batter } from "@/lib/datasets";
import { fmt } from "@/lib/format";
import { BATTER_COMPONENTS, BATTER_METRICS, batterComponentValue } from "@/lib/metrics";
import { validatePlayerSearch } from "@/lib/search";
import { median } from "@/lib/stats";

export const Route = createFileRoute("/batting")({
  validateSearch: validatePlayerSearch,
  head: () => ({
    meta: [
      { title: "Batting Intelligence | WicketWise | RR Pressure Lab" },
      {
        name: "description",
        content: "Ranked pressure batters with strike rate, dismissal rate, boundary rate and sample sizes from the supplied leaderboard.",
      },
      { property: "og:title", content: "Batting Under Pressure | WicketWise | RR Pressure Lab" },
      {
        property: "og:description",
        content: "Ranked pressure batters with strike rate, dismissal rate, boundary rate and sample sizes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:site_name", content: "WicketWise" },
      { property: "og:url", content: "https://wicketwise-rankings-and-insights.lovable.app/batting" },
      { property: "og:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "WicketWise | RR Pressure Lab — IPL 2027 auction intelligence" },
      { name: "twitter:title", content: "Batting Under Pressure | WicketWise | RR Pressure Lab" },
      { name: "twitter:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://wicketwise-rankings-and-insights.lovable.app/batting" }],
  }),
  component: BattingPage,
});

function BattingPage() {
  const { batters, bowlers, methodology, errors } = getDatasets();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const minDel = methodology?.eligibility.minDeliveries ?? 60;
  const minMat = methodology?.eligibility.minMatches ?? 5;
  const [filters, setFilters] = useState<Filters>({
    q: "",
    minDeliveries: minDel,
    minMatches: minMat,
    format: "all",
    showAll: false,
  });

  const formats = useMemo(
    () => [...new Set(batters.map((b) => b.format).filter((f): f is string => !!f))].sort(),
    [batters],
  );

  const view = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return batters.filter(
      (b) =>
        (!q || b.player.toLowerCase().includes(q)) &&
        (b.deliveries ?? 0) >= filters.minDeliveries &&
        (b.matches ?? 0) >= filters.minMatches &&
        (filters.format === "all" || b.format === filters.format),
    );
  }, [batters, filters]);

  if (errors.batters) return <DataError file={SOURCE_FILES.batters} message={errors.batters} />;

  const byId = new Map(batters.map((b) => [b.id, b]));
  const selected: Batter | null = (search.player != null ? byId.get(search.player) : undefined) ?? view[0] ?? batters[0] ?? null;
  const compare = search.compare != null && search.compare !== selected?.id ? (byId.get(search.compare) ?? null) : null;
  const bowlerIds = new Map(bowlers.map((b) => [b.id, b]));

  const setPlayer = (id: number) =>
    navigate({ search: (p) => ({ ...p, player: id }), replace: true, resetScroll: false });
  const setCompare = (id: number | null) =>
    navigate({
      search: (p) => {
        const next = { ...p };
        if (id == null) delete next.compare;
        else next.compare = id;
        return next;
      },
      replace: true,
      resetScroll: false,
    });

  const weights = new Map(methodology?.batterWeights.map((w) => [w.key, w.weight]) ?? []);
  const top10 = view.slice(0, 10);
  const medSr = median(view.map((b) => b.sr));
  const medDis = median(view.map((b) => b.dismissalRate));
  const cap = methodology?.cap.batter ?? null;

  const tip = (b: Batter) => [
    { label: "Pressure SR", value: fmt.sr(b.sr) },
    { label: "Dismissal rate", value: fmt.pct(b.dismissalRate, 2) },
    { label: "Boundary rate", value: fmt.pct(b.boundaryRate) },
    { label: "Sample", value: `${fmt.int(b.deliveries)} balls · ${fmt.int(b.matches)} mat` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        index="02"
        eyebrow="Batting intelligence"
        title="Batting Under Pressure"
        description={`Every eligible batter from ${SOURCE_FILES.batters}, ranked by the supplied adjusted pressure score. Ranks are global and never re-ordered by filters.`}
      >
        <Provenance kind="calculated" />
      </PageHeader>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        deliveryOptions={[minDel, 150, 250, 500]}
        matchOptions={[minMat, 15, 30]}
        formats={formats}
        count={view.length}
        total={batters.length}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <KpiCard icon={Users} label="Batters in view" value={view.length} sub={`of ${batters.length} eligible`} />
        <KpiCard icon={Zap} label="Median pressure SR" value={fmt.sr(medSr)} sub="players in current view" />
        <KpiCard icon={ShieldCheck} label="Median dismissal rate" value={fmt.pct(medDis, 2)} sub="dismissals per legal ball" />
        <KpiCard
          icon={Activity}
          label="Pressure balls in view"
          value={fmt.int(view.reduce((a, b) => a + (b.deliveries ?? 0), 0))}
          sub="sum of player samples"
        />
        <KpiCard
          icon={Gauge}
          highlight="gold"
          label="Top in view"
          value={<span className="text-2xl">{view[0]?.player ?? "—"}</span>}
          sub={view[0] ? `#${view[0].rank} · score ${fmt.score(view[0].adjusted)}` : "No players match"}
        />
      </div>

      <Panel
        title={filters.showAll ? `All batters in view (${view.length})` : "Top 10 pressure batters"}
        subtitle="Click a row to open the player profile. Click a column to sort. n = pressure deliveries (sample size); ×factor = sample discount."
      >
        <LeaderTable
          rows={view}
          metrics={BATTER_METRICS}
          selectedId={selected?.id ?? null}
          compareId={compare?.id ?? null}
          onSelect={setPlayer}
          onCompare={(id) => setCompare(id)}
          limit={filters.showAll ? null : 10}
          badge={(r) =>
            r.format ? (
              <span className="num rounded border border-border px-1 text-[9px] text-muted-foreground">{r.format}</span>
            ) : null
          }
        />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        {selected ? (
          <ProfilePanel
            player={selected.player}
            rank={selected.rank}
            total={batters.length}
            discipline="Batting"
            adjusted={selected.adjusted}
            raw={selected.raw}
            factor={selected.sampleFactor}
            deliveries={selected.deliveries}
            matches={selected.matches}
            cap={cap}
            tags={
              <>
                {selected.format ? (
                  <span className="num rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                    Format label: {selected.format}
                  </span>
                ) : null}
                {bowlerIds.has(selected.id) ? (
                  <span className="num rounded-full border border-steel/40 px-2 py-0.5 text-[10px] text-steel">
                    Also bowling #{bowlerIds.get(selected.id)?.rank}
                  </span>
                ) : null}
              </>
            }
            stats={[
              { label: "Pressure SR", value: fmt.sr(selected.sr), sub: `overall ${fmt.sr(selected.overallSr)}` },
              { label: "Pressure runs", value: fmt.int(selected.runs), sub: `${fmt.int(selected.legalBalls)} legal balls` },
              { label: "Dismissals", value: fmt.int(selected.dismissals), sub: `${fmt.pct(selected.dismissalRate, 2)} per ball` },
              { label: "4s / 6s", value: `${fmt.int(selected.fours)} / ${fmt.int(selected.sixes)}`, sub: `${fmt.pct(selected.boundaryRate)} boundary rate` },
            ]}
            components={BATTER_COMPONENTS.map((c) => ({
              label: c.label,
              pct: selected.pct[c.key],
              weight: weights.get(c.key) ?? null,
              detail: batterComponentValue(selected, c.key),
            }))}
          />
        ) : null}
        <Panel title="Ranking — top 10 in view" subtitle="Adjusted pressure score (0–100). Gold = overall #1, pink = selected.">
          {top10.length ? (
            <RankingBars
              data={top10.map((b) => ({ id: b.id, name: b.player, value: b.adjusted, rank: b.rank, tip: tip(b) }))}
              selectedId={selected?.id ?? null}
              compareId={compare?.id ?? null}
              onSelect={setPlayer}
              valueFmt={fmt.score}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No players in view.</p>
          )}
        </Panel>
      </div>

      <Panel
        title="Strike rate vs dismissal rate"
        subtitle="Each dot is one batter in view; size = pressure deliveries. Dashed gold lines = medians of the view. Top-left = scores fast and rarely gets out."
        right={<Provenance kind="calculated" />}
      >
        <PressureScatter
          data={view
            .filter((b) => b.sr != null && b.dismissalRate != null)
            .map((b) => ({
              id: b.id,
              name: b.player,
              rank: b.rank,
              x: (b.dismissalRate ?? 0) * 100,
              y: b.sr ?? 0,
              z: b.deliveries ?? 0,
              tip: [{ label: "Score", value: fmt.score(b.adjusted), accent: true }, ...tip(b)],
            }))}
          xLabel="Dismissal rate (% of legal balls)"
          yLabel="Pressure strike rate"
          xFmt={(v) => `${v.toFixed(1)}%`}
          yFmt={(v) => v.toFixed(0)}
          xMedian={medDis != null ? medDis * 100 : null}
          yMedian={medSr}
          selectedId={selected?.id ?? null}
          compareId={compare?.id ?? null}
          onSelect={setPlayer}
        />
      </Panel>

      {selected ? (
        <ComparePanel
          aName={selected.player}
          bName={compare?.player ?? null}
          pickers={
            <>
              <PlayerPicker options={batters} value={selected.id} onChange={(id) => id != null && setPlayer(id)} placeholder="Player A" />
              <span className="eyebrow">vs</span>
              <PlayerPicker
                options={batters}
                value={compare?.id ?? null}
                excludeId={selected.id}
                onChange={setCompare}
                placeholder="Choose player B"
                tone="steel"
                clearable
              />
            </>
          }
          axes={BATTER_COMPONENTS.map((c) => ({ axis: c.short, a: selected.pct[c.key], b: compare?.pct[c.key] ?? null }))}
          rows={[
            ...BATTER_METRICS.map((m) => ({
              label: m.label,
              a: m.get(selected),
              b: compare ? m.get(compare) : null,
              fmt: m.fmt,
              better: m.better,
            })),
            { label: "Global rank", a: selected.rank, b: compare?.rank ?? null, fmt: (v) => (v == null ? "—" : `#${v}`), better: "low" as const },
          ]}
        />
      ) : null}
    </div>
  );
}
