/**
 * Strategic-recommendation layer. Everything here is analyst judgement built on top of
 * the supplied calculated statistics; the UI must label it as a recommendation.
 */
import type { Batter, Bowler } from "./datasets";
import {
  BATTER_COMPONENTS,
  BOWLER_COMPONENTS,
  batterComponentValue,
  bowlerComponentValue,
} from "./metrics";
import { fmt, ordinal } from "./format";

export type Tier = "must" | "high" | "value" | "backup";

export const PER_TIER = 3;

export const TIER_RULES = {
  must: { topShare: 0.1, fullSample: true, minMatches: 25, minComponentPct: 60 },
  high: { topShare: 0.1, minDeliveries: 200, minMatches: 15 },
  value: { maxSampleFactor: 1, minRaw: 85, minMatches: 8 },
  backup: { topShare: 0.25, minDeliveries: 500, minMatches: 40 },
} as const;

export interface TierDef {
  id: Tier;
  letter: string;
  label: string;
  intent: string;
  criteria: string;
}

export const TIERS: TierDef[] = [
  {
    id: "must",
    letter: "A",
    label: "Must Target",
    intent: "Elite and proven: top-tier score, full sample, no weak scoring component.",
    criteria: `Top ${TIER_RULES.must.topShare * 100}% adjusted score · full sample (no sample discount) · ≥${TIER_RULES.must.minMatches} pressure matches · every score component ≥ ${TIER_RULES.must.minComponentPct}th percentile`,
  },
  {
    id: "high",
    letter: "B",
    label: "High Priority",
    intent: "Top-tier score on a solid sample, but with one weaker component or fewer matches.",
    criteria: `Top ${TIER_RULES.high.topShare * 100}% adjusted score · ≥${TIER_RULES.high.minDeliveries} pressure deliveries · ≥${TIER_RULES.high.minMatches} pressure matches`,
  },
  {
    id: "value",
    letter: "C",
    label: "Value Picks",
    intent: "Outstanding per-ball profile on a smaller sample — upside if validated. Price is unverified.",
    criteria: `Raw score ≥ ${TIER_RULES.value.minRaw} · sample discount applied (below cap) · ≥${TIER_RULES.value.minMatches} pressure matches`,
  },
  {
    id: "backup",
    letter: "D",
    label: "Backup Options",
    intent: "High-volume, dependable pressure records — a reliable floor if primary targets are unavailable.",
    criteria: `Top ${TIER_RULES.backup.topShare * 100}% adjusted score · ≥${TIER_RULES.backup.minDeliveries} pressure deliveries · ≥${TIER_RULES.backup.minMatches} pressure matches`,
  },
];

type Row = Batter | Bowler;

function pctValues(r: Row): number[] {
  return Object.values(r.pct).filter((v): v is number => v != null);
}

export function selectTiers<T extends Row>(rows: T[]): Record<Tier, T[]> {
  const n = rows.length;
  const topRank = (share: number) => Math.ceil(n * share);
  const taken = new Set<number>();
  const pick = (pred: (r: T) => boolean) => {
    const out: T[] = [];
    for (const r of rows) {
      if (out.length >= PER_TIER) break;
      if (taken.has(r.id) || !pred(r)) continue;
      out.push(r);
      taken.add(r.id);
    }
    return out;
  };
  const m = TIER_RULES.must;
  const h = TIER_RULES.high;
  const v = TIER_RULES.value;
  const b = TIER_RULES.backup;

  const must = pick((r) => {
    const p = pctValues(r);
    return (
      r.rank <= topRank(m.topShare) &&
      r.sampleFactor != null &&
      r.sampleFactor >= 0.9999 &&
      (r.matches ?? 0) >= m.minMatches &&
      p.length === 4 &&
      Math.min(...p) >= m.minComponentPct
    );
  });
  const high = pick(
    (r) =>
      r.rank <= topRank(h.topShare) &&
      (r.deliveries ?? 0) >= h.minDeliveries &&
      (r.matches ?? 0) >= h.minMatches,
  );
  const value = pick(
    (r) =>
      r.sampleFactor != null &&
      r.sampleFactor < v.maxSampleFactor &&
      (r.raw ?? 0) >= v.minRaw &&
      (r.matches ?? 0) >= v.minMatches,
  );
  const backup = pick(
    (r) =>
      r.rank <= topRank(b.topShare) &&
      (r.deliveries ?? 0) >= b.minDeliveries &&
      (r.matches ?? 0) >= b.minMatches,
  );
  return { must, high, value, backup };
}

export interface Narrative {
  why: string[];
  contribution: string;
  risks: string[];
}

export function batterNarrative(b: Batter, cap: number | null): Narrative {
  const comps = BATTER_COMPONENTS.map((c) => ({ ...c, pct: b.pct[c.key] })).filter(
    (c): c is typeof c & { pct: number } => c.pct != null,
  );
  const strongest = [...comps].sort((a, z) => z.pct - a.pct).slice(0, 2);
  const why = strongest.map(
    (c) =>
      `${c.short}: ${batterComponentValue(b, c.key)} — ${ordinal(Math.round(c.pct))} percentile of eligible batters.`,
  );
  if (b.srRetention != null && b.srRetention > 1)
    why.push(
      `Scores faster under pressure than overall (SR ${fmt.sr(b.sr)} vs ${fmt.sr(b.overallSr)}).`,
    );

  const p = b.pct;
  let contribution = "Balanced pressure batter with no single dominant trait — flexible middle-order cover.";
  if ((p.sr ?? 0) >= 85 && (p.boundary ?? 0) >= 85)
    contribution =
      "Pressure accelerator: boundary-hitting profile suits the death overs and steep chases where the required rate climbs.";
  else if ((p.dismissal ?? 0) >= 85 && (p.sr ?? 0) >= 75)
    contribution =
      "Pressure stabiliser: keeps scoring at pace while rarely giving his wicket away — useful after early wickets fall.";
  else if ((p.retention ?? 0) >= 85)
    contribution =
      "Tempo keeper: holds or lifts his normal scoring rate when the match situation tightens.";

  const risks: string[] = [];
  comps
    .filter((c) => c.pct < 50)
    .forEach((c) =>
      risks.push(`Weak spot — ${c.short.toLowerCase()} at ${ordinal(Math.round(c.pct))} percentile (${batterComponentValue(b, c.key)}).`),
    );
  if (b.sampleFactor != null && b.sampleFactor < 0.9999)
    risks.push(
      `Smaller sample: ${fmt.int(b.deliveries)} pressure deliveries${cap ? ` (cap ${cap})` : ""}; score discounted from ${fmt.score(b.raw)} to ${fmt.score(b.adjusted)}.`,
    );
  if ((b.matches ?? 0) < 20) risks.push(`Only ${fmt.int(b.matches)} pressure matches in the sample.`);
  if (b.format === "T20I")
    risks.push("Source labels this sample “T20I” — IPL-specific pressure record needs validation.");
  if (!risks.length) risks.push("No statistical red flags in the supplied leaderboard.");
  return { why, contribution, risks };
}

export function bowlerNarrative(b: Bowler, cap: number | null): Narrative {
  const comps = BOWLER_COMPONENTS.map((c) => ({ ...c, pct: b.pct[c.key] })).filter(
    (c): c is typeof c & { pct: number } => c.pct != null,
  );
  const strongest = [...comps].sort((a, z) => z.pct - a.pct).slice(0, 2);
  const why = strongest.map(
    (c) =>
      `${c.short}: ${bowlerComponentValue(b, c.key)} — ${ordinal(Math.round(c.pct))} percentile of eligible bowlers.`,
  );
  if (b.wickets != null) why.push(`${fmt.int(b.wickets)} pressure wickets in ${fmt.int(b.matches)} matches.`);

  const p = b.pct;
  let contribution = "Balanced pressure bowler — dependable overs across phases without one dominant trait.";
  if ((p.economy ?? 0) >= 85 && (p.dot ?? 0) >= 85)
    contribution =
      "Squeeze bowler: builds dot-ball pressure and limits scoring when the opposition must accelerate.";
  else if ((p.wickets ?? 0) >= 85)
    contribution =
      "Strike option: takes wickets at a high rate when batters are forced to attack.";
  else if ((p.boundary ?? 0) >= 85)
    contribution = "Boundary suppressor: hard to hit to the rope in high-leverage overs.";

  const risks: string[] = [];
  comps
    .filter((c) => c.pct < 50)
    .forEach((c) =>
      risks.push(`Weak spot — ${c.short.toLowerCase()} at ${ordinal(Math.round(c.pct))} percentile (${bowlerComponentValue(b, c.key)}).`),
    );
  if (b.sampleFactor != null && b.sampleFactor < 0.9999)
    risks.push(
      `Smaller sample: ${fmt.int(b.deliveries)} pressure deliveries${cap ? ` (cap ${cap})` : ""}; score discounted from ${fmt.score(b.raw)} to ${fmt.score(b.adjusted)}.`,
    );
  if ((b.matches ?? 0) < 20) risks.push(`Only ${fmt.int(b.matches)} pressure matches in the sample.`);
  if (!risks.length) risks.push("No statistical red flags in the supplied leaderboard.");
  return { why, contribution, risks };
}
