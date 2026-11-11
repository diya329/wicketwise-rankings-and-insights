export interface PlayerSearch {
  player?: number;
  compare?: number;
}

function asId(v: unknown): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isInteger(n) ? n : undefined;
}

export function validatePlayerSearch(s: Record<string, unknown>): PlayerSearch {
  const out: PlayerSearch = {};
  const p = asId(s["player"]);
  const c = asId(s["compare"]);
  if (p !== undefined) out.player = p;
  if (c !== undefined) out.compare = c;
  return out;
}
