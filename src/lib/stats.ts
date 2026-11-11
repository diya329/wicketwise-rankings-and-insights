export function clean(xs: (number | null | undefined)[]): number[] {
  return xs.filter((x): x is number => x != null && Number.isFinite(x));
}

export function mean(xs: (number | null | undefined)[]): number | null {
  const v = clean(xs);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

export function median(xs: (number | null | undefined)[]): number | null {
  const v = clean(xs).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? (v[mid] ?? null) : ((v[mid - 1] ?? 0) + (v[mid] ?? 0)) / 2;
}

/** Pearson correlation over pairs where both values are present. */
export function pearson(pairs: [number | null, number | null][]): number | null {
  const p = pairs.filter((x): x is [number, number] => x[0] != null && x[1] != null);
  if (p.length < 3) return null;
  const mx = p.reduce((a, [x]) => a + x, 0) / p.length;
  const my = p.reduce((a, [, y]) => a + y, 0) / p.length;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of p) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}
