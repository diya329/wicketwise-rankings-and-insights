import { describe, expect, it } from "vitest";
import { buildDatasets, getDatasets } from "@/lib/datasets";
import { selectTiers } from "@/lib/shortlist";

const ds = getDatasets();

describe("source data", () => {
  it("loads every row of the uploaded leaderboards", () => {
    expect(ds.errors).toEqual({ batters: null, bowlers: null, methodology: null });
    expect(ds.batters).toHaveLength(270);
    expect(ds.bowlers).toHaveLength(248);
  });

  it("keeps the supplied ranking order", () => {
    expect(ds.batters[0]?.player).toBe("Jos Buttler");
    expect(ds.batters[0]?.adjusted).toBeCloseTo(91.5556, 3);
    expect(ds.bowlers[0]?.player).toBe("Mohammad Nawaz");
    expect(ds.bowlers[1]?.player).toBe("Sufiyan Muqeem");
  });

  it("uses the methodology weights and caps exactly as written", () => {
    const m = ds.methodology!;
    expect(m.batterWeights.map((w) => [w.key, w.weight])).toEqual([
      ["sr", 40],
      ["dismissal", 25],
      ["boundary", 15],
      ["retention", 20],
    ]);
    expect(m.bowlerWeights.map((w) => [w.key, w.weight])).toEqual([
      ["economy", 40],
      ["wickets", 25],
      ["dot", 20],
      ["boundary", 15],
    ]);
    expect(m.cap).toEqual({ batter: 250, bowler: 300 });
    expect(m.eligibility.minDeliveries).toBe(60);
    expect(m.eligibility.minMatches).toBe(5);
  });

  it("every adjusted score reproduces from the formula", () => {
    expect(ds.integrity.batters?.adjustedMatches).toBe(270);
    expect(ds.integrity.bowlers?.adjustedMatches).toBe(248);
  });

  it("reports a clear error instead of data when a file is malformed", () => {
    const broken = buildDatasets({ batters: "a,b\n1,2", bowlers: "", methodology: "Item,Definition\n" });
    expect(broken.batters).toHaveLength(0);
    expect(broken.errors.batters).toMatch(/missing columns/);
    expect(broken.errors.bowlers).not.toBeNull();
  });
});

describe("shortlist rules", () => {
  const bat = selectTiers(ds.batters);
  const bowl = selectTiers(ds.bowlers);

  it("never lists a player in two tiers", () => {
    const ids = [...Object.values(bat).flat(), ...Object.values(bowl).flat()].map((p) => `${p.kind}-${p.id}`);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("Must Target requires a full sample, not just a top rank", () => {
    for (const p of [...bat.must, ...bowl.must]) expect(p.sampleFactor).toBeCloseTo(1, 4);
    // Sufiyan Muqeem is #2 but on a discounted sample, so he is not a Must Target.
    expect(bowl.must.map((p) => p.player)).not.toContain("Sufiyan Muqeem");
  });

  it("Value Picks are discounted-sample players", () => {
    for (const p of [...bat.value, ...bowl.value]) expect(p.sampleFactor ?? 1).toBeLessThan(1);
  });
});
