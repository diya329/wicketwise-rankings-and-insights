import type { Batter, Bowler } from "./datasets";
import { mean, median, pearson } from "./stats";

export interface Discovery {
  title: string;
  detail: string;
}

export function sum(xs: (number | null)[]) {
  return xs.reduce<number>((a, b) => a + (b ?? 0), 0);
}

export function overviewStats(batters: Batter[], bowlers: Bowler[]) {
  const batterIds = new Map(batters.map((b) => [b.id, b]));
  const dual = bowlers
    .filter((w) => batterIds.has(w.id))
    .map((w) => ({ bowler: w, batter: batterIds.get(w.id) as Batter }));
  const dualStrong = dual.filter((d) => d.batter.adjusted >= 55 && d.bowler.adjusted >= 55);

  const fasterUnderPressure = batters.filter((b) => (b.srRetention ?? 0) > 1).length;
  const batReduced = batters.filter((b) => (b.sampleFactor ?? 1) < 0.9999);
  const bowlReduced = bowlers.filter((b) => (b.sampleFactor ?? 1) < 0.9999);
  const biggestDrop = [...batReduced, ...bowlReduced]
    .map((r) => ({ r, drop: (r.raw ?? r.adjusted) - r.adjusted }))
    .sort((a, b) => b.drop - a.drop)[0];

  return {
    batterCount: batters.length,
    bowlerCount: bowlers.length,
    batterDeliveries: sum(batters.map((b) => b.deliveries)),
    bowlerDeliveries: sum(bowlers.map((b) => b.deliveries)),
    topBatter: batters[0] ?? null,
    topBowler: bowlers[0] ?? null,
    fasterUnderPressure,
    medianPressureSr: median(batters.map((b) => b.sr)),
    medianOverallSr: median(batters.map((b) => b.overallSr)),
    medianBatScore: median(batters.map((b) => b.adjusted)),
    medianBowlScore: median(bowlers.map((b) => b.adjusted)),
    medianBatDeliveries: median(batters.map((b) => b.deliveries)),
    medianBowlDeliveries: median(bowlers.map((b) => b.deliveries)),
    medianEconomy: median(bowlers.map((b) => b.economy)),
    medianDotRate: median(bowlers.map((b) => b.dotRate)),
    medianBoundaryRate: median(batters.map((b) => b.boundaryRate)),
    top10BoundaryRate: mean(batters.slice(0, 10).map((b) => b.boundaryRate)),
    top10DotRate: mean(bowlers.slice(0, 10).map((b) => b.dotRate)),
    batReduced: batReduced.length,
    bowlReduced: bowlReduced.length,
    biggestDrop,
    srVsDismissal: pearson(batters.map((b) => [b.sr, b.dismissalRate])),
    econVsWickets: pearson(bowlers.map((b) => [b.economy, b.wkts6])),
    batSampleVsScore: pearson(batters.map((b) => [b.deliveries, b.adjusted])),
    bowlSampleVsScore: pearson(bowlers.map((b) => [b.deliveries, b.adjusted])),
    dual,
    dualStrong,
  };
}

export type OverviewStats = ReturnType<typeof overviewStats>;
