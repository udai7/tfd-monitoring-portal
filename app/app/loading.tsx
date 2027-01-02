import { Loader2 } from "lucide-react";

export default function AppLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="flex items-center justify-between border-b border-border/70 pb-6">
        <div className="space-y-2.5">
          <div className="h-4 w-32 animate-pulse rounded-full bg-surface-2" />
          <div className="h-8 w-64 animate-pulse rounded-xl bg-surface-2" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded-full bg-surface" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-2xs">
          <Loader2 className="size-3.5 animate-spin text-primary" />
          Loading…
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-border/70 bg-card"
          />
        ))}
      </div>

      <div className="h-64 animate-pulse rounded-2xl border border-border/70 bg-card" />
    </div>
  );
}
