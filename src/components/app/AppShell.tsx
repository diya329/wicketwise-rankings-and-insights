import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpenText, CircleDot, Database, Gauge, Menu, Target, TrendingUp, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { getDatasets } from "@/lib/datasets";
import { cn } from "@/lib/utils";
import { GlobalSearch } from "./GlobalSearch";
import wicketwiseMark from "@/assets/wicketwise-mark.png";

const NAV = [
  { to: "/", label: "Executive Overview", icon: Gauge, n: "01" },
  { to: "/batting", label: "Batting Intelligence", icon: TrendingUp, n: "02" },
  { to: "/bowling", label: "Bowling Intelligence", icon: CircleDot, n: "03" },
  { to: "/shortlist", label: "Auction Shortlist", icon: Target, n: "04" },
  { to: "/methodology", label: "Methodology", icon: BookOpenText, n: "05" },
] as const;

export function Wordmark() {
  return (
    <div className="flex items-center gap-3">
      <img src={wicketwiseMark} alt="" width={40} height={40} className="h-10 w-10 rounded-xl shadow-glow" />
      <div className="leading-tight">
        <div className="text-gold-metallic font-display text-lg font-bold uppercase italic tracking-[0.08em]">WicketWise</div>
        <div className="eyebrow text-[9px]">RR Pressure Lab · IPL 2027</div>
      </div>
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <span
              className={cn(
                "absolute left-0 top-2 bottom-2 w-0.5 rounded-full transition-opacity",
                active ? "bg-primary opacity-100" : "opacity-0",
              )}
            />
            <Icon className={cn("h-4 w-4", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} aria-hidden />
            <span className="flex-1">{item.label}</span>
            <span className={cn("num text-[10px]", active ? "text-gold" : "text-muted-foreground/60")}>{item.n}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function DataStatus() {
  const { batters, bowlers, errors, methodology } = getDatasets();
  const ok = !errors.batters && !errors.bowlers && !errors.methodology;
  return (
    <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3">
      <div className="flex items-center gap-2 eyebrow text-[9px]">
        <Database className="h-3 w-3" aria-hidden /> Data scope
      </div>
      <p className="mt-1.5 text-xs leading-snug text-sidebar-foreground">
        {methodology?.scope ?? "Scope unavailable"}
      </p>
      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className={cn("h-1.5 w-1.5 rounded-full", ok ? "bg-success" : "bg-destructive")} />
        {ok ? `${batters.length} batters · ${bowlers.length} bowlers loaded` : "A source file failed to load"}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { methodology } = getDatasets();

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 lg:flex">
        <Wordmark />
        <div className="mt-8 eyebrow px-3 text-[9px]">Analysis</div>
        <div className="mt-2">
          <NavList />
        </div>
        <div className="mt-auto space-y-3">
          <DataStatus />
          <p className="px-1 text-[10px] leading-snug text-muted-foreground/70">
            Independent hackathon project. Not affiliated with or endorsed by Rajasthan Royals.
          </p>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="page-enter absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar px-4 py-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <Wordmark />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-sidebar-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <GlobalSearch className="mt-5" onNavigate={() => setMobileOpen(false)} />
            <div className="mt-5">
              <NavList onNavigate={() => setMobileOpen(false)} />
            </div>
            <div className="mt-auto">
              <DataStatus />
            </div>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-md md:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <img src={wicketwiseMark} alt="" width={28} height={28} className="h-7 w-7 rounded-lg" />
            <span className="text-gold-metallic font-display text-base font-bold uppercase italic tracking-[0.06em]">WicketWise</span>
            <span className="hidden font-display text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground min-[380px]:inline">RR Pressure Lab</span>
          </div>
          <GlobalSearch className="hidden w-full max-w-sm md:block" />
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-[11px] text-muted-foreground sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
              <span className="num uppercase tracking-wider">Scope</span>
              <span className="text-foreground">{methodology?.scope?.replace(/ from supplied files$/i, "") ?? "—"}</span>
            </span>
          </div>
        </header>
        <main key={pathname} className="page-enter mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
