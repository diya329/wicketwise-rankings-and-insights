import { Bar, BarChart, Cell, LabelList, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";
import { ChartBox } from "./ChartFrame";
import { CHART, TooltipCard, datumOf, type TooltipRow } from "./ChartTooltip";

export interface RankDatum {
  id: number;
  name: string;
  value: number | null;
  rank: number;
  tip: TooltipRow[];
}

export function RankingBars({
  data,
  selectedId,
  compareId,
  onSelect,
  valueFmt,
  domain = [0, 100],
  height,
  label = "Adjusted score",
  reference,
}: {
  data: RankDatum[];
  selectedId?: number | null;
  compareId?: number | null;
  onSelect?: (id: number) => void;
  valueFmt: (v: number | null) => string;
  domain?: [number, number | "auto"];
  height?: number;
  label?: string;
  reference?: { value: number; label: string } | null;
}) {
  const h = height ?? Math.max(160, data.length * 34 + 20);
  return (
    <ChartBox height={h}>
      <BarChart data={data} layout="vertical" margin={{ top: reference ? 16 : 0, right: 48, bottom: 0, left: 0 }} barCategoryGap={7}>
        <XAxis type="number" domain={domain} hide />
        <YAxis
          type="category"
          dataKey="name"
          width={150}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "var(--color-foreground)" }}
          tickFormatter={(v: string, i: number) => `${data[i]?.rank ?? ""}. ${v.length > 15 ? `${v.slice(0, 14)}…` : v}`}
        />
        {reference ? (
          <ReferenceLine
            x={reference.value}
            stroke={CHART.gold}
            strokeDasharray="4 4"
            label={{ value: reference.label, position: "top", fill: "var(--color-gold)", fontSize: 10 }}
          />
        ) : null}
        <Tooltip
          cursor={{ fill: "oklch(1 0 0 / 0.04)" }}
          content={(p) => {
            const d = datumOf<RankDatum>(p);
            return d ? (
              <TooltipCard
                title={d.name}
                sub={`Rank ${d.rank}`}
                rows={[{ label, value: valueFmt(d.value), accent: true }, ...d.tip]}
              />
            ) : null;
          }}
        />
        <Bar
          dataKey="value"
          radius={[0, 4, 4, 0]}
          onClick={(d: { payload?: RankDatum }) => d.payload && onSelect?.(d.payload.id)}
          className={onSelect ? "cursor-pointer" : ""}
          isAnimationActive
        >
          {data.map((d) => (
            <Cell
              key={d.id}
              fill={
                d.id === selectedId
                  ? CHART.pink
                  : d.id === compareId
                    ? CHART.steel
                    : d.rank === 1
                      ? CHART.gold
                      : CHART.faint
              }
            />
          ))}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(v: number) => valueFmt(v)}
            style={{ fill: "var(--color-foreground)", fontSize: 11, fontFamily: "var(--font-mono)" }}
          />
        </Bar>
      </BarChart>
    </ChartBox>
  );
}
