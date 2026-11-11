import { cn } from "@/lib/utils";

export function RankBadge({ rank, size = "md" }: { rank: number; size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-11 w-11 text-base" : size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-xs";
  return (
    <span
      aria-label={`Rank ${rank}`}
      className={cn(
        "num inline-flex shrink-0 items-center justify-center rounded-md font-semibold",
        dims,
        rank === 1
          ? "bg-gold-metallic text-gold-foreground shadow-gold"
          : rank <= 3
            ? "border border-gold/50 text-gold"
            : rank <= 10
              ? "border border-primary/40 text-foreground"
              : "border border-border text-muted-foreground",
      )}
    >
      {rank}
    </span>
  );
}
