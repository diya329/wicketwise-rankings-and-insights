import { CartesianGrid, Cell, ReferenceLine, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, Label } from "recharts";
import { ChartBox } from "./ChartFrame";
import { CHART, TooltipCard, datumOf, type TooltipRow } from "./ChartTooltip";

export interface ScatterDatum {
  id: number;
  name: string;
  rank: number;
  x: number;
  y: number;
  z: number;
  tip: TooltipRow[];
}

export function PressureScatter({
  data,
  xLabel,
  yLabel,
  xFmt,
  yFmt,
  xMedian,
  yMedian,
  selectedId,
  compareId,
  onSelect,
  height = 340,
}: {
  data: ScatterDatum[];
  xLabel: string;
  yLabel: string;
  xFmt: (v: number) => string;
  yFmt: (v: number) => string;
  xMedian: number | null;
  yMedian: number | null;
  selectedId: number | null;
  compareId: number | null;
  onSelect: (id: number) => void;
  height?: number;
}) {
  // Draw highlighted points last so they sit on top.
  const ordered = [...data].sort((a, b) => {
    const w = (d: ScatterDatum) => (d.id === selectedId ? 3 : d.id === compareId ? 2 : d.rank === 1 ? 1 : 0);
    return w(a) - w(b);
  });
  return (
    <ChartBox height={height}>
      <ScatterChart margin={{ top: 10, right: 16, bottom: 28, left: 4 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" dataKey="x" tickFormatter={xFmt} domain={["auto", "auto"]} tickLine={false}>
          <Label value={xLabel} position="bottom" offset={10} style={{ fill: "var(--color-muted-foreground)", fontSize: 11 }} />
        </XAxis>
        <YAxis type="number" dataKey="y" tickFormatter={yFmt} domain={["auto", "auto"]} tickLine={false} width={48}>
          <Label value={yLabel} angle={-90} position="insideLeft" style={{ fill: "var(--color-muted-foreground)", fontSize: 11, textAnchor: "middle" }} />
        </YAxis>
        <ZAxis type="number" dataKey="z" range={[24, 260]} />
        {xMedian != null ? (
          <ReferenceLine x={xMedian} stroke={CHART.gold} strokeOpacity={0.45} strokeDasharray="4 4" />
        ) : null}
        {yMedian != null ? (
          <ReferenceLine y={yMedian} stroke={CHART.gold} strokeOpacity={0.45} strokeDasharray="4 4" />
        ) : null}
        <Tooltip
          cursor={{ strokeDasharray: "3 3", stroke: CHART.muted }}
          content={(p) => {
            const d = datumOf<ScatterDatum>(p);
            return d ? <TooltipCard title={d.name} sub={`Rank ${d.rank}`} rows={d.tip} /> : null;
          }}
        />
        <Scatter data={ordered} onClick={(d: { payload?: ScatterDatum }) => d.payload && onSelect(d.payload.id)} className="cursor-pointer">
          {ordered.map((d) => (
            <Cell
              key={d.id}
              fill={d.id === selectedId ? CHART.pink : d.id === compareId ? CHART.steel : d.rank === 1 ? CHART.gold : CHART.faint}
              stroke={d.id === selectedId || d.id === compareId ? "var(--color-foreground)" : "none"}
              strokeWidth={1.5}
            />
          ))}
        </Scatter>
      </ScatterChart>
    </ChartBox>
  );
}
