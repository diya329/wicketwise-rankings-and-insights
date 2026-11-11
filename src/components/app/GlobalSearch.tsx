import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getDatasets } from "@/lib/datasets";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

export function GlobalSearch({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { batters, bowlers } = getDatasets();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return [];
    const all = [
      ...batters.map((b) => ({ id: b.id, player: b.player, rank: b.rank, score: b.adjusted, kind: "Batting" as const })),
      ...bowlers.map((b) => ({ id: b.id, player: b.player, rank: b.rank, score: b.adjusted, kind: "Bowling" as const })),
    ];
    return all
      .filter((r) => r.player.toLowerCase().includes(term))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 8);
  }, [q, batters, bowlers]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key === "/" && target?.tagName !== "INPUT" && target?.tagName !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (r: (typeof results)[number]) => {
    setOpen(false);
    setQ("");
    onNavigate?.();
    if (r.kind === "Batting") navigate({ to: "/batting", search: { player: r.id } });
    else navigate({ to: "/bowling", search: { player: r.id } });
  };

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && results[active]) go(results[active]);
          else if (e.key === "Escape") setOpen(false);
        }}
        placeholder="Search any player…"
        aria-label="Search players"
        className="h-9 w-full rounded-lg border border-input bg-surface pl-9 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      <kbd className="num pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 text-[10px] text-muted-foreground">
        /
      </kbd>
      {open && q.trim().length >= 2 ? (
        <div className="absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-lg border border-border bg-popover shadow-2xl">
          {results.length ? (
            <ul role="listbox">
              {results.map((r, i) => (
                <li key={`${r.kind}-${r.id}`}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => go(r)}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm",
                      i === active ? "bg-accent" : "",
                    )}
                  >
                    <span className="truncate text-foreground">{r.player}</span>
                    <span className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
                      <span className={r.kind === "Batting" ? "text-primary" : "text-steel"}>{r.kind}</span>
                      <span className="num">#{r.rank}</span>
                      <span className="num text-foreground">{fmt.score(r.score)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-3 text-sm text-muted-foreground">No player in either leaderboard matches “{q}”.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
