import type { Batter, Bowler, BatterComponent, BowlerComponent, Num } from "./datasets";
import { fmt } from "./format";

export interface MetricDef<T> {
  key: string;
  label: string;
  short: string;
  get: (r: T) => Num;
  fmt: (v: Num) => string;
  better: "high" | "low";
  hint?: string;
}

export const BATTER_COMPONENTS: { key: BatterComponent; label: string; short: string }[] = [
  { key: "sr", label: "Pressure strike rate", short: "Strike rate" },
  { key: "dismissal", label: "Dismissal avoidance (inverse dismissal rate)", short: "Survival" },
  { key: "boundary", label: "Boundary rate", short: "Boundaries" },
  { key: "retention", label: "Strike-rate retention", short: "SR retention" },
];

export const BOWLER_COMPONENTS: { key: BowlerComponent; label: string; short: string }[] = [
  { key: "economy", label: "Economy control (inverse economy)", short: "Economy" },
  { key: "wickets", label: "Wickets per six balls", short: "Wickets" },
  { key: "dot", label: "Dot-ball rate", short: "Dots" },
  { key: "boundary", label: "Boundary prevention (inverse boundary rate)", short: "Boundary prev." },
];

export const BATTER_METRICS: MetricDef<Batter>[] = [
  { key: "adjusted", label: "Adjusted pressure score", short: "Score", get: (r) => r.adjusted, fmt: fmt.score, better: "high" },
  { key: "sr", label: "Pressure strike rate", short: "Press. SR", get: (r) => r.sr, fmt: fmt.sr, better: "high", hint: "Runs per 100 legal balls under pressure" },
  { key: "dismissalRate", label: "Dismissal rate", short: "Dism. %", get: (r) => r.dismissalRate, fmt: (v) => fmt.pct(v, 2), better: "low", hint: "Dismissals per legal ball under pressure" },
  { key: "boundaryRate", label: "Boundary rate", short: "Bound. %", get: (r) => r.boundaryRate, fmt: (v) => fmt.pct(v), better: "high", hint: "Fours + sixes per pressure delivery" },
  { key: "srRetention", label: "Strike-rate retention", short: "SR ret.", get: (r) => r.srRetention, fmt: fmt.ratio, better: "high", hint: "Pressure SR ÷ overall SR" },
  { key: "deliveries", label: "Pressure deliveries", short: "Balls", get: (r) => r.deliveries, fmt: fmt.int, better: "high", hint: "Sample size" },
  { key: "matches", label: "Pressure matches", short: "Mat.", get: (r) => r.matches, fmt: fmt.int, better: "high", hint: "Sample size" },
];

export const BOWLER_METRICS: MetricDef<Bowler>[] = [
  { key: "adjusted", label: "Adjusted pressure score", short: "Score", get: (r) => r.adjusted, fmt: fmt.score, better: "high" },
  { key: "economy", label: "Pressure economy", short: "Econ.", get: (r) => r.economy, fmt: fmt.econ, better: "low", hint: "Runs conceded per six legal balls" },
  { key: "wickets", label: "Wickets", short: "Wkts", get: (r) => r.wickets, fmt: fmt.int, better: "high" },
  { key: "wkts6", label: "Wickets per six balls", short: "W/6", get: (r) => r.wkts6, fmt: fmt.dec2, better: "high" },
  { key: "dotRate", label: "Dot-ball percentage", short: "Dot %", get: (r) => r.dotRate, fmt: (v) => fmt.pct(v), better: "high" },
  { key: "boundaryRate", label: "Boundary-concession percentage", short: "Bound. %", get: (r) => r.boundaryRate, fmt: (v) => fmt.pct(v), better: "low" },
  { key: "deliveries", label: "Pressure deliveries", short: "Balls", get: (r) => r.deliveries, fmt: fmt.int, better: "high", hint: "Sample size" },
  { key: "matches", label: "Pressure matches", short: "Mat.", get: (r) => r.matches, fmt: fmt.int, better: "high", hint: "Sample size" },
];

export function batterComponentValue(b: Batter, key: BatterComponent): string {
  switch (key) {
    case "sr":
      return `SR ${fmt.sr(b.sr)}`;
    case "dismissal":
      return `${fmt.pct(b.dismissalRate, 2)} dismissal rate`;
    case "boundary":
      return `${fmt.pct(b.boundaryRate)} boundary rate`;
    case "retention":
      return `${fmt.ratio(b.srRetention)} of overall SR`;
  }
}

export function bowlerComponentValue(b: Bowler, key: BowlerComponent): string {
  switch (key) {
    case "economy":
      return `economy ${fmt.econ(b.economy)}`;
    case "wickets":
      return `${fmt.dec2(b.wkts6)} wickets per six balls`;
    case "dot":
      return `${fmt.pct(b.dotRate)} dot balls`;
    case "boundary":
      return `${fmt.pct(b.boundaryRate)} boundaries conceded`;
  }
}
