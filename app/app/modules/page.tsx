import {
  CalendarClock,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  Sparkles,
} from "lucide-react";
import { ModuleCatalogCard } from "@/components/modules/ModuleCatalogCard";
import { AccentIcon } from "@/components/AccentIcon";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Badge } from "@/components/ui/badge";
import { FORMATS, formatsFor, MODULES } from "@/lib/formats";
import { getModuleProfile } from "@/lib/module-profiles";

export default function AppModulesPage() {
  const summary = [
    {
      label: "Functional modules",
      value: MODULES.length,
      sub: "Departmental divisions",
      icon: Layers,
      accent: {
        bg: "bg-violet-100",
        border: "border-violet-200",
        icon: "text-violet-700",
      },
    },
    {
      label: "Standardised formats",
      value: FORMATS.length,
      sub: "Monthly & periodic",
      icon: FileSpreadsheet,
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
      },
    },
    {
      label: "Reporting cycle",
      value: "June 2026",
      sub: "FY 2026–27 active",
      icon: CalendarClock,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
      },
    },
    {
      label: "Workflow coverage",
      value: "5 tiers",
      sub: "Beat to PCCF HQ",
      icon: FolderKanban,
      accent: {
        bg: "bg-amber-100",
        border: "border-amber-200",
        icon: "text-amber-800",
      },
    },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card px-6 py-8 shadow-[0_24px_60px_-28px_rgba(21,128,61,0.22)] sm:px-9 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_0%_0%,oklch(0.94_0.04_152),transparent_55%),radial-gradient(ellipse_70%_50%_at_100%_100%,oklch(0.93_0.03_220),transparent_50%)] dark:opacity-15"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full bg-emerald-200/25 blur-3xl"
        />
        <div className="relative max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <AccentIcon
              icon={Sparkles}
              size="sm"
              className="border-emerald-200 bg-emerald-100"
              iconClassName="text-emerald-700"
            />
            <Badge
              variant="outline"
              className="rounded-full border-emerald-200 bg-emerald-50/90 text-[10px] font-semibold text-emerald-800"
            >
              Division workspaces
            </Badge>
          </div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.35rem] sm:leading-tight">
            Monitoring modules
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            Each division ships its own photographic brief, domain metrics, and
            a curated set of standardised formats—open a workspace to preview
            live tables or file June-cycle returns.
          </p>
        </div>
      </section>

      <section
        aria-label="Modules overview"
        className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
      >
        {summary.map((item) => (
          <SummaryStatTile
            key={item.label}
            label={item.label}
            value={item.value}
            sub={item.sub}
            icon={item.icon}
            accent={item.accent}
          />
        ))}
      </section>

      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display text-xl font-semibold tracking-tight">
              Division catalog
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {MODULES.length} workspaces · photographic cards · one-click entry
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((mod) => {
            const profile = getModuleProfile(mod.id);
            return (
              <ModuleCatalogCard
                key={mod.id}
                mod={mod}
                formatCount={formatsFor(mod.id).length}
                focus={profile.focus}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}