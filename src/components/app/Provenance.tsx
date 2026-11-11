import { Calculator, Lightbulb, ShieldQuestion } from "lucide-react";
import { cn } from "@/lib/utils";

type Kind = "calculated" | "recommendation" | "verify";

const META: Record<Kind, { label: string; icon: typeof Calculator; cls: string; title: string }> = {
  calculated: {
    label: "Calculated statistic",
    icon: Calculator,
    cls: "border-steel/40 bg-steel/10 text-steel",
    title: "Taken from or computed directly from the uploaded leaderboard files.",
  },
  recommendation: {
    label: "Strategic recommendation",
    icon: Lightbulb,
    cls: "border-primary/50 bg-primary/12 text-primary",
    title: "Analyst judgement built on the calculated statistics — not a data value.",
  },
  verify: {
    label: "Requires verification",
    icon: ShieldQuestion,
    cls: "border-gold/45 bg-gold/10 text-gold",
    title: "Not contained in the supplied data. Confirm before acting.",
  },
};

export function Provenance({ kind, className, compact }: { kind: Kind; className?: string; compact?: boolean }) {
  const m = META[kind];
  const Icon = m.icon;
  return (
    <span
      title={m.title}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]",
        m.cls,
        className,
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {compact ? (kind === "calculated" ? "Calc." : kind === "recommendation" ? "Rec." : "Verify") : m.label}
    </span>
  );
}
