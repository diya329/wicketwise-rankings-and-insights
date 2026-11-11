import batterCsv from "@/data/Batter_Leaderboard.csv?raw";
import bowlerCsv from "@/data/Bowler_Leaderboard.csv?raw";
import methodologyCsv from "@/data/Methodology_and_Definitions.csv?raw";
import { parseCsv, toNum } from "./csv";

export type Num = number | null;

export interface Batter {
  kind: "batter";
  id: number;
  player: string;
  rank: number;
  deliveries: Num;
  matches: Num;
  runs: Num;
  legalBalls: Num;
  dismissals: Num;
  fours: Num;
  sixes: Num;
  sr: Num;
  overallSr: Num;
  format: string | null;
  dismissalRate: Num;
  boundaryRate: Num;
  srRetention: Num;
  pct: { sr: Num; dismissal: Num; boundary: Num; retention: Num };
  raw: Num;
  sampleFactor: Num;
  adjusted: number;
}

export interface Bowler {
  kind: "bowler";
  id: number;
  player: string;
  rank: number;
  deliveries: Num;
  matches: Num;
  runsConceded: Num;
  legalBalls: Num;
  wickets: Num;
  dots: Num;
  economy: Num;
  wkts6: Num;
  dotRate: Num;
  boundaryRate: Num;
  pct: { economy: Num; wickets: Num; dot: Num; boundary: Num };
  raw: Num;
  sampleFactor: Num;
  adjusted: number;
}

export type BatterComponent = keyof Batter["pct"];
export type BowlerComponent = keyof Bowler["pct"];

export interface WeightPart<K extends string> {
  label: string;
  weight: number;
  key: K | null;
}

export interface Methodology {
  items: { item: string; definition: string }[];
  scope: string | null;
  pressureRules: { label: string; text: string }[];
  eligibility: { text: string | null; minDeliveries: number | null; minMatches: number | null };
  batterScoreText: string | null;
  bowlerScoreText: string | null;
  batterWeights: WeightPart<BatterComponent>[];
  bowlerWeights: WeightPart<BowlerComponent>[];
  sampleText: string | null;
  cap: { batter: number | null; bowler: number | null };
  caution: string | null;
}

export interface IntegrityCheck {
  rows: number;
  rawMatches: number;
  adjustedMatches: number;
  eligible: number;
}

export interface DatasetState {
  batters: Batter[];
  bowlers: Bowler[];
  methodology: Methodology | null;
  errors: { batters: string | null; bowlers: string | null; methodology: string | null };
  warnings: string[];
  integrity: { batters: IntegrityCheck | null; bowlers: IntegrityCheck | null };
}

const BATTER_COLS = [
  "player_id",
  "player",
  "pressure_deliveries",
  "pressure_matches",
  "pressure_strike_rate",
  "dismissal_rate",
  "boundary_rate",
  "sr_retention",
  "adjusted_score",
];
const BOWLER_COLS = [
  "player_id",
  "player",
  "pressure_deliveries",
  "pressure_matches",
  "pressure_economy",
  "wickets",
  "wickets_per_6_balls",
  "dot_ball_rate",
  "boundary_rate",
  "adjusted_score",
];

function missingCols(header: string[], required: string[]) {
  return required.filter((c) => !header.includes(c));
}

function rankByScore<T extends { adjusted: number; rank: number }>(list: T[]): T[] {
  // Stable sort keeps source order on ties; rank = position in supplied ranking.
  const sorted = list
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.adjusted - a.r.adjusted || a.i - b.i)
    .map(({ r }) => r);
  sorted.forEach((r, i) => (r.rank = i + 1));
  return sorted;
}

export function parseBatters(text: string, warnings: string[]): Batter[] {
  const { header, rows } = parseCsv(text);
  const miss = missingCols(header, BATTER_COLS);
  if (miss.length) throw new Error(`Batter leaderboard is missing columns: ${miss.join(", ")}`);
  const out: Batter[] = [];
  rows.forEach((r, i) => {
    const adjusted = toNum(r["adjusted_score"]);
    const player = r["player"] ?? "";
    if (!player || adjusted == null) {
      warnings.push(`Batter row ${i + 2} skipped: missing player name or adjusted score.`);
      return;
    }
    out.push({
      kind: "batter",
      id: toNum(r["player_id"]) ?? -(i + 1),
      player,
      rank: 0,
      deliveries: toNum(r["pressure_deliveries"]),
      matches: toNum(r["pressure_matches"]),
      runs: toNum(r["pressure_runs"]),
      legalBalls: toNum(r["legal_balls"]),
      dismissals: toNum(r["dismissals"]),
      fours: toNum(r["fours"]),
      sixes: toNum(r["sixes"]),
      sr: toNum(r["pressure_strike_rate"]),
      overallSr: toNum(r["overall_strike_rate"]),
      format: r["format_mode"] ? r["format_mode"] : null,
      dismissalRate: toNum(r["dismissal_rate"]),
      boundaryRate: toNum(r["boundary_rate"]),
      srRetention: toNum(r["sr_retention"]),
      pct: {
        sr: toNum(r["pressure_strike_rate_pct"]),
        dismissal: toNum(r["dismissal_rate_pct"]),
        boundary: toNum(r["boundary_rate_pct"]),
        retention: toNum(r["sr_retention_pct"]),
      },
      raw: toNum(r["raw_score"]),
      sampleFactor: toNum(r["sample_factor"]),
      adjusted,
    });
  });
  if (!out.length) throw new Error("Batter leaderboard contains no usable rows.");
  return rankByScore(out);
}

export function parseBowlers(text: string, warnings: string[]): Bowler[] {
  const { header, rows } = parseCsv(text);
  const miss = missingCols(header, BOWLER_COLS);
  if (miss.length) throw new Error(`Bowler leaderboard is missing columns: ${miss.join(", ")}`);
  const out: Bowler[] = [];
  rows.forEach((r, i) => {
    const adjusted = toNum(r["adjusted_score"]);
    const player = r["player"] ?? "";
    if (!player || adjusted == null) {
      warnings.push(`Bowler row ${i + 2} skipped: missing player name or adjusted score.`);
      return;
    }
    out.push({
      kind: "bowler",
      id: toNum(r["player_id"]) ?? -(i + 1),
      player,
      rank: 0,
      deliveries: toNum(r["pressure_deliveries"]),
      matches: toNum(r["pressure_matches"]),
      runsConceded: toNum(r["runs_conceded"]),
      legalBalls: toNum(r["legal_balls"]),
      wickets: toNum(r["wickets"]),
      dots: toNum(r["dot_deliveries"]),
      economy: toNum(r["pressure_economy"]),
      wkts6: toNum(r["wickets_per_6_balls"]),
      dotRate: toNum(r["dot_ball_rate"]),
      boundaryRate: toNum(r["boundary_rate"]),
      pct: {
        economy: toNum(r["pressure_economy_pct"]),
        wickets: toNum(r["wickets_per_6_balls_pct"]),
        dot: toNum(r["dot_ball_rate_pct"]),
        boundary: toNum(r["boundary_rate_pct"]),
      },
      raw: toNum(r["raw_score"]),
      sampleFactor: toNum(r["sample_factor"]),
      adjusted,
    });
  });
  if (!out.length) throw new Error("Bowler leaderboard contains no usable rows.");
  return rankByScore(out);
}

const BATTER_LABELS: Record<string, BatterComponent> = {
  "pressure strike-rate": "sr",
  "inverse dismissal-rate": "dismissal",
  "boundary-rate": "boundary",
  "strike-rate-retention": "retention",
};
const BOWLER_LABELS: Record<string, BowlerComponent> = {
  "inverse pressure economy": "economy",
  "wickets per 6 balls": "wickets",
  "dot-ball-rate": "dot",
  "inverse boundary-rate": "boundary",
};

function parseWeights<K extends string>(
  text: string | null,
  labels: Record<string, K>,
): WeightPart<K>[] {
  if (!text) return [];
  const parts: WeightPart<K>[] = [];
  const re = /(\d+(?:\.\d+)?)%\s+(.+?)\s+percentile/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const label = (m[2] ?? "").trim();
    parts.push({ label, weight: Number(m[1]), key: labels[label.toLowerCase()] ?? null });
  }
  return parts;
}

export function parseMethodology(text: string): Methodology {
  const { header, rows } = parseCsv(text);
  if (!header.includes("Item") || !header.includes("Definition"))
    throw new Error("Methodology file must contain 'Item' and 'Definition' columns.");
  const items = rows.map((r) => ({ item: r["Item"] ?? "", definition: r["Definition"] ?? "" }));
  const get = (name: string) =>
    items.find((i) => i.item.toLowerCase() === name.toLowerCase())?.definition ?? null;

  const elig = get("Eligibility");
  const em = elig?.match(/(\d+)\s+pressure deliveries.*?(\d+)\s+matches/i);
  const sample = get("Sample adjustment");
  const capB = sample?.match(/cap\s*=\s*(\d+)\s*batter/i);
  const capW = sample?.match(/(\d+)\s*bowler/i);
  const batterScoreText = get("Batter score");
  const bowlerScoreText = get("Bowler score");

  return {
    items,
    scope: get("Scope"),
    pressureRules: items
      .filter((i) => /^pressure rule/i.test(i.item))
      .map((i) => ({ label: i.item, text: i.definition })),
    eligibility: {
      text: elig,
      minDeliveries: em?.[1] ? Number(em[1]) : null,
      minMatches: em?.[2] ? Number(em[2]) : null,
    },
    batterScoreText,
    bowlerScoreText,
    batterWeights: parseWeights(batterScoreText, BATTER_LABELS),
    bowlerWeights: parseWeights(bowlerScoreText, BOWLER_LABELS),
    sampleText: sample,
    cap: { batter: capB?.[1] ? Number(capB[1]) : null, bowler: capW?.[1] ? Number(capW[1]) : null },
    caution: get("Caution"),
  };
}

export function sampleFactorFor(deliveries: number, cap: number) {
  return 0.75 + 0.25 * Math.sqrt(Math.min(deliveries, cap) / cap);
}

function integrity<K extends string>(
  rows: { deliveries: Num; matches: Num; raw: Num; adjusted: number; pct: Record<K, Num> }[],
  weights: WeightPart<K>[],
  cap: number | null,
  elig: Methodology["eligibility"],
): IntegrityCheck | null {
  if (!weights.length || weights.some((w) => !w.key) || cap == null) return null;
  let rawMatches = 0;
  let adjustedMatches = 0;
  let eligible = 0;
  for (const r of rows) {
    let raw = 0;
    let ok = true;
    for (const w of weights) {
      const v = w.key ? r.pct[w.key] : null;
      if (v == null) ok = false;
      else raw += (w.weight / 100) * v;
    }
    if (ok && r.raw != null && Math.abs(raw - r.raw) < 0.01) rawMatches++;
    if (r.raw != null && r.deliveries != null) {
      const adj = r.raw * sampleFactorFor(r.deliveries, cap);
      if (Math.abs(adj - r.adjusted) < 0.01) adjustedMatches++;
    }
    if (
      r.deliveries != null &&
      r.matches != null &&
      (elig.minDeliveries == null || r.deliveries >= elig.minDeliveries) &&
      (elig.minMatches == null || r.matches >= elig.minMatches)
    )
      eligible++;
  }
  return { rows: rows.length, rawMatches, adjustedMatches, eligible };
}

export function buildDatasets(src: {
  batters: string;
  bowlers: string;
  methodology: string;
}): DatasetState {
  const warnings: string[] = [];
  const errors: DatasetState["errors"] = { batters: null, bowlers: null, methodology: null };
  let batters: Batter[] = [];
  let bowlers: Bowler[] = [];
  let methodology: Methodology | null = null;
  try {
    batters = parseBatters(src.batters, warnings);
  } catch (e) {
    errors.batters = e instanceof Error ? e.message : String(e);
  }
  try {
    bowlers = parseBowlers(src.bowlers, warnings);
  } catch (e) {
    errors.bowlers = e instanceof Error ? e.message : String(e);
  }
  try {
    methodology = parseMethodology(src.methodology);
  } catch (e) {
    errors.methodology = e instanceof Error ? e.message : String(e);
  }

  const elig = methodology?.eligibility ?? { text: null, minDeliveries: null, minMatches: null };
  return {
    batters,
    bowlers,
    methodology,
    errors,
    warnings,
    integrity: {
      batters: methodology
        ? integrity(batters, methodology.batterWeights, methodology.cap.batter, elig)
        : null,
      bowlers: methodology
        ? integrity(bowlers, methodology.bowlerWeights, methodology.cap.bowler, elig)
        : null,
    },
  };
}

let cache: DatasetState | null = null;
export function getDatasets(): DatasetState {
  if (!cache) {
    try {
      cache = buildDatasets({
        batters: batterCsv,
        bowlers: bowlerCsv,
        methodology: methodologyCsv,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      cache = {
        batters: [],
        bowlers: [],
        methodology: null,
        errors: { batters: msg, bowlers: msg, methodology: msg },
        warnings: [],
        integrity: { batters: null, bowlers: null },
      };
    }
  }
  return cache;
}

export const SOURCE_FILES = {
  batters: "Batter_Leaderboard.csv",
  bowlers: "Bowler_Leaderboard.csv",
  methodology: "Methodology_and_Definitions.csv",
} as const;
