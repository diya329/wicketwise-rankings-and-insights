import { cn } from "@/lib/utils";

export function PercentileBar({
  label,
  pct,
  detail,
  weight,
  tone = "pink",
}: {
  label: string;
  pct: number | null;
  detail?: string;
  weight?: number | null;
  tone?: "pink" | "steel";
}) {
  const v = pct == null ? 0 : Math.max(0, Math.min(100, pct));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-foreground">
          {label}
          {weight != null ? <span className="ml-1.5 text-muted-foreground">· {weight}% weight</span> : null}
        </span>
        <span className="num text-foreground">{pct == null ? "—" : Math.round(pct)}<span className="text-muted-foreground"> pctl</span></span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-[width] duration-700", tone === "pink" ? "bg-pink-gradient" : "bg-steel")}
          style={{ width: `${v}%` }}
        />
      </div>
      {detail ? <div className="mt-1 text-[11px] text-muted-foreground">{detail}</div> : null}
    </div>
  );
}
