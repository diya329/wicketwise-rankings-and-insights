import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: LucideIcon;
  highlight?: "gold" | "pink";
}) {
  return (
    <div
      className={cn(
        "panel group relative overflow-hidden p-4 transition-transform duration-300 hover:-translate-y-0.5",
        highlight === "gold" && "border-gold/40",
        highlight === "pink" && "border-primary/40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="eyebrow">{label}</span>
        {Icon ? (
          <Icon
            className={cn("h-4 w-4", highlight === "gold" ? "text-gold" : "text-primary")}
            aria-hidden
          />
        ) : null}
      </div>
      <div className="mt-3 min-h-9 font-display text-3xl font-semibold leading-none text-foreground">
        {value}
      </div>
      {sub ? <div className="mt-2 text-xs leading-snug text-muted-foreground">{sub}</div> : null}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-60",
          highlight === "gold" ? "bg-gold-metallic" : "bg-pink-gradient",
        )}
      />
    </div>
  );
}
