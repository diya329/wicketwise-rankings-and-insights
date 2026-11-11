const dash = "—";

export const fmt = {
  score: (v: number | null | undefined) => (v == null ? dash : v.toFixed(1)),
  sr: (v: number | null | undefined) => (v == null ? dash : v.toFixed(1)),
  econ: (v: number | null | undefined) => (v == null ? dash : v.toFixed(2)),
  pct: (v: number | null | undefined, d = 1) => (v == null ? dash : `${(v * 100).toFixed(d)}%`),
  pctile: (v: number | null | undefined) => (v == null ? dash : `${Math.round(v)}`),
  ratio: (v: number | null | undefined) => (v == null ? dash : `${v.toFixed(2)}×`),
  dec2: (v: number | null | undefined) => (v == null ? dash : v.toFixed(2)),
  int: (v: number | null | undefined) => (v == null ? dash : Math.round(v).toLocaleString("en-IN")),
};

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0] ?? "th");
}
