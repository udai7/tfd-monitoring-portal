import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FileSpreadsheet } from "lucide-react";
import { ModuleAccentIcon } from "@/components/ModuleAccentIcon";
import { Badge } from "@/components/ui/badge";
import { getModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import type { ModuleId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ModuleCatalogCard({
  mod,
  formatCount,
  focus,
}: {
  mod: {
    id: ModuleId;
    name: string;
    blurb: string;
    image: string;
  };
  formatCount: number;
  focus?: string;
}) {
  const accent = getModuleAccent(mod.id);
  const ModIcon = getModuleIcon(mod.id);

  return (
    <Link href={`/app/modules/${mod.id}`} className="group block h-full">
      <article
        className={cn(
          "lift relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs",
          "ring-1 ring-transparent transition-[box-shadow,ring-color] group-hover:ring-primary/15",
        )}
      >
        <div className="relative h-36 shrink-0 overflow-hidden sm:h-40">
          <Image
            src={mod.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div
            className={cn(
              "absolute inset-0 bg-gradient-to-t from-card via-card/55 to-transparent",
            )}
          />
          <div
            className={cn(
              "absolute inset-0 opacity-35 mix-blend-multiply",
              accent.bg,
            )}
          />
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
            <ModuleAccentIcon moduleId={mod.id} icon={ModIcon} size="md" />
            <Badge
              variant="outline"
              className={cn(
                "rounded-full border-background/60 bg-background/90 text-[10px] font-semibold shadow-sm backdrop-blur-sm",
                accent.icon,
              )}
            >
              <FileSpreadsheet className="mr-1 size-3 opacity-80" />
              {formatCount} {formatCount === 1 ? "format" : "formats"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-4 pt-3">
          {focus ? (
            <p
              className={cn(
                "mb-2 w-fit rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                accent.border,
                accent.soft,
                accent.icon,
              )}
            >
              {focus}
            </p>
          ) : null}
          <h2 className="display text-lg font-semibold tracking-tight text-foreground">
            {mod.name}
          </h2>
          <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {mod.blurb}
          </p>
          <div
            className={cn(
              "mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs font-semibold",
              accent.icon,
            )}
          >
            <span>Enter workspace</span>
            <span className="flex size-8 items-center justify-center rounded-full border border-border/70 bg-surface/80 transition-colors group-hover:border-primary/30 group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-px group-hover:-translate-y-px" />
            </span>
          </div>
        </div>

        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-0 top-0 h-full w-1 opacity-0 transition-opacity group-hover:opacity-100",
            accent.barSolid,
          )}
        />
      </article>
    </Link>
  );
}