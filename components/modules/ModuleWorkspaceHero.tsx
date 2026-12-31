import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarRange, FileEdit, Layers } from "lucide-react";
import { ModuleAccentIcon } from "@/components/ModuleAccentIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import type { ModuleDomainProfile } from "@/lib/module-profiles";
import type { ModuleId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ModuleWorkspaceHero({
  mod,
  profile,
  formatCount,
  accent,
  firstFormatId,
}: {
  mod: { id: ModuleId; name: string; blurb: string; image: string };
  profile: ModuleDomainProfile;
  formatCount: number;
  accent: ModuleAccent;
  firstFormatId?: string;
}) {
  const ModIcon = getModuleIcon(mod.id);

  return (
    <div className="space-y-3">
      <Link
        href="/app/modules"
        className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        All modules
      </Link>

      <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_20px_50px_-24px_rgba(21,128,61,0.25)]">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div
            className={cn(
              "relative flex flex-col justify-center px-6 py-8 sm:px-9 sm:py-10",
              accent.soft,
            )}
          >
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute -left-16 top-8 size-48 rounded-full blur-3xl opacity-60",
                accent.bg,
              )}
            />
            <div className="relative space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <ModuleAccentIcon moduleId={mod.id} icon={ModIcon} size="lg" />
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-full text-[10px] font-semibold uppercase tracking-wide",
                    accent.border,
                    accent.bg,
                    accent.icon,
                  )}
                >
                  {profile.focus}
                </Badge>
                <Badge
                  variant="outline"
                  className="rounded-full border-border/80 bg-card/90 text-[10px] font-medium text-muted-foreground"
                >
                  <Layers className="mr-1 size-3" />
                  {formatCount} {formatCount === 1 ? "format" : "formats"}
                </Badge>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {mod.id.replace(/_/g, " ")} · June 2026 cycle
                </p>
                <h1 className="display mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-[2.35rem] sm:leading-tight">
                  {mod.name}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {mod.blurb}{" "}
                  <span className="text-foreground/85">{profile.tagline}.</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {firstFormatId ? (
                  <>
                    <Button
                      asChild
                      size="sm"
                      className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
                    >
                      <Link href={`/app/formats/${firstFormatId}/entry`}>
                        <FileEdit className="mr-1.5 size-3.5" />
                        New entry
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className={cn(
                        "h-9 rounded-full border-border/80 bg-card/90 px-4 text-xs font-medium",
                        accent.border,
                      )}
                    >
                      <Link href={`/app/formats/${firstFormatId}`}>
                        Open primary format
                      </Link>
                    </Button>
                  </>
                ) : null}
                <Badge
                  variant="outline"
                  className="h-9 rounded-full border-sky-200 bg-sky-50 px-3 text-xs font-medium text-sky-800"
                >
                  <CalendarRange className="mr-1.5 size-3.5" />
                  FY 2026–27
                </Badge>
              </div>
            </div>
          </div>

          <div className="relative min-h-[220px] lg:min-h-[320px]">
            <Image
              src={mod.image}
              alt={mod.name}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-card via-card/20 to-transparent lg:from-[color-mix(in_oklch,var(--card)_88%,transparent)]" />
            <div
              className={cn(
                "absolute inset-0 opacity-25 mix-blend-multiply dark:opacity-15 dark:mix-blend-screen",
                accent.bg,
              )}
            />
            <div
              className={cn(
                "absolute bottom-4 right-4 max-w-[200px] rounded-2xl border border-white/40 bg-white/75 p-3 text-xs shadow-lg backdrop-blur-md dark:bg-card/80",
                accent.border,
              )}
            >
              <p className={cn("font-semibold", accent.icon)}>Field desk</p>
              <p className="mt-1 leading-snug text-muted-foreground">
                Preview tables, submit returns, and verify checklist items for
                this division.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}