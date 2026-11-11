import { createFileRoute } from "@tanstack/react-router";
import { CircleDot, Gauge, Target, Timer, Users } from "lucide-react";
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
import { getDatasets, SOURCE_FILES, type Bowler } from "@/lib/datasets";
import { fmt } from "@/lib/format";
import { BOWLER_COMPONENTS, BOWLER_METRICS, bowlerComponentValue } from "@/lib/metrics";
import { validatePlayerSearch } from "@/lib/search";
import { median } from "@/lib/stats";

export const Route = createFileRoute("/bowling")({
  validateSearch: validatePlayerSearch,
  head: () => ({
    meta: [
      { title: "Bowling Intelligence | WicketWise | RR Pressure Lab" },
      {
        name: "description",
        content: "Ranked pressure bowlers with economy, wickets, dot-ball and boundary-concession rates and sample sizes from the supplied leaderboard.",
      },
      { property: "og:title", content: "Bowling Under Pressure | WicketWise | RR Pressure Lab" },
      {
        property: "og:description",
        content: "Ranked pressure bowlers with economy, wickets, dot-ball and boundary-concession rates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:site_name", content: "WicketWise" },
      { property: "og:url", content: "https://wicketwise-rankings-and-insights.lovable.app/bowling" },
      { property: "og:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "WicketWise | RR Pressure Lab — IPL 2027 auction intelligence" },
      { name: "twitter:title", content: "Bowling Under Pressure | WicketWise | RR Pressure Lab" },
      { name: "twitter:image", content: "https://wicketwise-rankings-and-insights.lovable.app/og-wicketwise.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://wicketwise-rankings-and-insights.lovable.app/bowling" }],
  }),
  component: BowlingPage,
});

function BowlingPage() {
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

  const view = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return bowlers.filter(
      (b) =>
        (!q || b.player.toLowerCase().includes(q)) &&
        (b.deliveries ?? 0) >= filters.minDeliveries &&
        (b.matches ?? 0) >= filters.minMatches,
    );
  }, [bowlers, filters]);

  if (errors.bowlers) return <DataError file={SOURCE_FILES.bowlers} message={errors.bowlers} />;

  const byId = new Map(bowlers.map((b) => [b.id, b]));
  const selected: Bowler | null = (search.player != null ? byId.get(search.player) : undefined) ?? view[0] ?? bowlers[0] ?? null;
  const compare = search.compare != null && search.compare !== selected?.id ? (byId.get(search.compare) ?? null) : null;
  const batterIds = new Map(batters.map((b) => [b.id, b]));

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

  const weights = new Map(methodology?.bowlerWeights.map((w) => [w.key, w.weight]) ?? []);
  const top10 = view.slice(0, 10);
  const medEcon = median(view.map((b) => b.economy));
  const medW6 = median(view.map((b) => b.wkts6));
  const medDot = median(view.map((b) => b.dotRate));
  const cap = methodology?.cap.bowler ?? null;

  const tip = (b: Bowler) => [
    { label: "Economy", value: fmt.econ(b.economy) },
    { label: "Wickets", value: `${fmt.int(b.wickets)} (${fmt.dec2(b.wkts6)}/6 balls)` },
    { label: "Dot balls", value: fmt.pct(b.dotRate) },
    { label: "Sample", value: `${fmt.int(b.deliveries)} balls · ${fmt.int(b.matches)} mat` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        index="03"
        eyebrow="Bowling intelligence"
        title="Bowling Under Pressure"
        description={`Every eligible bowler from ${SOURCE_FILES.bowlers}, ranked by the supplied adjusted pressure score. The bowling file has no format or team field, so no format filter is offered.`}
      >
        <Provenance kind="calculated" />
      </PageHeader>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        deliveryOptions={[minDel, 150, 300, 500]}
        matchOptions={[minMat, 15, 30]}
        count={view.length}
        total={bowlers.length}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <KpiCard icon={Users} label="Bowlers in view" value={view.length} sub={`of ${bowlers.length} eligible`} />
        <KpiCard icon={Timer} label="Median economy" value={fmt.econ(medEcon)} sub="runs per six legal balls" />
        <KpiCard icon={Target} label="Median wickets / 6" value={fmt.dec2(medW6)} sub="players in current view" />
        <KpiCard icon={CircleDot} label="Median dot-ball %" value={fmt.pct(medDot)} sub="of pressure deliveries" />
        <KpiCard
          icon={Gauge}
          highlight="gold"
          label="Top in view"
          value={<span className="text-2xl">{view[0]?.player ?? "—"}</span>}
          sub={view[0] ? `#${view[0].rank} · score ${fmt.score(view[0].adjusted)}` : "No players match"}
        />
      </div>

      <Panel
        title={filters.showAll ? `All bowlers in view (${view.length})` : "Top 10 pressure bowlers"}
        subtitle="Click a row to open the player profile. Click a column to sort. n = pressure deliveries (sample size); ×factor = sample discount."
      >
        <LeaderTable
          rows={view}
          metrics={BOWLER_METRICS}
          selectedId={selected?.id ?? null}
          compareId={compare?.id ?? null}
          onSelect={setPlayer}
          onCompare={(id) => setCompare(id)}
          limit={filters.showAll ? null : 10}
        />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        {selected ? (
          <ProfilePanel
            player={selected.player}
            rank={selected.rank}
            total={bowlers.length}
            discipline="Bowling"
            adjusted={selected.adjusted}
            raw={selected.raw}
            factor={selected.sampleFactor}
            deliveries={selected.deliveries}
            matches={selected.matches}
            cap={cap}
            tags={
              batterIds.has(selected.id) ? (
                <span className="num rounded-full border border-primary/40 px-2 py-0.5 text-[10px] text-primary">
                  Also batting #{batterIds.get(selected.id)?.rank}
                </span>
              ) : null
            }
            stats={[
              { label: "Economy", value: fmt.econ(selected.economy), sub: `${fmt.int(selected.runsConceded)} runs conceded` },
              { label: "Wickets", value: fmt.int(selected.wickets), sub: `${fmt.dec2(selected.wkts6)} per six balls` },
              { label: "Dot balls", value: fmt.int(selected.dots), sub: `${fmt.pct(selected.dotRate)} of deliveries` },
              { label: "Boundary %", value: fmt.pct(selected.boundaryRate), sub: `${fmt.int(selected.legalBalls)} legal balls` },
            ]}
            components={BOWLER_COMPONENTS.map((c) => ({
              label: c.label,
              pct: selected.pct[c.key],
              weight: weights.get(c.key) ?? null,
              detail: bowlerComponentValue(selected, c.key),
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

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Panel
          title="Economy vs wickets per six balls"
          subtitle="Size = pressure deliveries. Dashed gold lines = medians of the view. Top-left = cheap and penetrative."
          right={<Provenance kind="calculated" />}
        >
          <PressureScatter
            data={view
              .filter((b) => b.economy != null && b.wkts6 != null)
              .map((b) => ({
                id: b.id,
                name: b.player,
                rank: b.rank,
                x: b.economy ?? 0,
                y: b.wkts6 ?? 0,
                z: b.deliveries ?? 0,
                tip: [{ label: "Score", value: fmt.score(b.adjusted), accent: true }, ...tip(b)],
              }))}
            xLabel="Pressure economy (runs per six balls)"
            yLabel="Wickets per six balls"
            xFmt={(v) => v.toFixed(1)}
            yFmt={(v) => v.toFixed(2)}
            xMedian={medEcon}
            yMedian={medW6}
            selectedId={selected?.id ?? null}
            compareId={compare?.id ?? null}
            onSelect={setPlayer}
          />
        </Panel>
        <Panel
          title="Dot-ball comparison"
          subtitle="Dot-ball % of the top 10 ranked bowlers in view, against the view median."
          right={<Provenance kind="calculated" />}
        >
          {top10.length ? (
            <RankingBars
              data={top10.map((b) => ({
                id: b.id,
                name: b.player,
                value: b.dotRate != null ? b.dotRate * 100 : null,
                rank: b.rank,
                tip: tip(b),
              }))}
              selectedId={selected?.id ?? null}
              compareId={compare?.id ?? null}
              onSelect={setPlayer}
              valueFmt={(v) => (v == null ? "—" : `${v.toFixed(1)}%`)}
              domain={[0, 70]}
              label="Dot-ball %"
              reference={medDot != null ? { value: medDot * 100, label: `median ${(medDot * 100).toFixed(1)}%` } : null}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No players in view.</p>
          )}
        </Panel>
      </div>

      {selected ? (
        <ComparePanel
          aName={selected.player}
          bName={compare?.player ?? null}
          pickers={
            <>
              <PlayerPicker options={bowlers} value={selected.id} onChange={(id) => id != null && setPlayer(id)} placeholder="Player A" />
              <span className="eyebrow">vs</span>
              <PlayerPicker
                options={bowlers}
                value={compare?.id ?? null}
                excludeId={selected.id}
                onChange={setCompare}
                placeholder="Choose player B"
                tone="steel"
                clearable
              />
            </>
          }
          axes={BOWLER_COMPONENTS.map((c) => ({ axis: c.short, a: selected.pct[c.key], b: compare?.pct[c.key] ?? null }))}
          rows={[
            ...BOWLER_METRICS.map((m) => ({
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
