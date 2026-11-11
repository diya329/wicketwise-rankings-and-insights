import { AlertTriangle } from "lucide-react";

export function DataError({ file, message }: { file: string; message: string }) {
  return (
    <div role="alert" className="panel flex items-start gap-3 border-destructive/60 p-5">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
      <div>
        <p className="font-semibold text-foreground">Could not load {file}</p>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          No substitute or sample figures are shown. Fix the source file and reload.
        </p>
      </div>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
