import { Check, ChevronsUpDown, X } from "lucide-react";
import { useState } from "react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Option {
  id: number;
  player: string;
  rank: number;
  adjusted: number;
}

export function PlayerPicker({
  options,
  value,
  onChange,
  placeholder,
  excludeId,
  tone = "pink",
  clearable,
}: {
  options: Option[];
  value: number | null;
  onChange: (id: number | null) => void;
  placeholder: string;
  excludeId?: number | null;
  tone?: "pink" | "steel";
  clearable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.id === value) ?? null;
  return (
    <div className="flex items-center gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex h-9 min-w-52 items-center justify-between gap-2 rounded-lg border bg-surface px-3 text-left text-sm transition-colors",
              tone === "pink" ? "border-primary/50 hover:border-primary" : "border-steel/50 hover:border-steel",
            )}
          >
            <span className={cn("truncate", current ? "text-foreground" : "text-muted-foreground")}>
              {current ? (
                <>
                  <span className="num mr-1.5 text-muted-foreground">#{current.rank}</span>
                  {current.player}
                </>
              ) : (
                placeholder
              )}
            </span>
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72 border-border bg-popover p-0" align="start">
          <Command>
            <CommandInput placeholder="Type a player name…" />
            <CommandList className="max-h-72">
              <CommandEmpty>No player found.</CommandEmpty>
              {options
                .filter((o) => o.id !== excludeId)
                .map((o) => (
                  <CommandItem
                    key={o.id}
                    value={`${o.player} ${o.id}`}
                    onSelect={() => {
                      onChange(o.id);
                      setOpen(false);
                    }}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Check className={cn("h-3.5 w-3.5", o.id === value ? "opacity-100" : "opacity-0")} />
                      <span className="num w-8 text-[11px] text-muted-foreground">#{o.rank}</span>
                      <span className="truncate">{o.player}</span>
                    </span>
                    <span className="num text-[11px] text-muted-foreground">{fmt.score(o.adjusted)}</span>
                  </CommandItem>
                ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {clearable && current ? (
        <button
          onClick={() => onChange(null)}
          aria-label="Clear comparison"
          className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
