import type { LucideIcon } from "lucide-react";
import { Sparkline } from "@/components/charts/Sparkline";
import { AccentIcon } from "@/components/AccentIcon";
import { cn } from "@/lib/utils";

export type SummaryAccent = {
  bg: string;
  border: string;
  icon: string;
  dot?: string;
};

export function SummaryStatTile({
  label,
  value,
  sub,
  icon: Icon,
  accent,
  valueClassName,
  compactValue,
  sparkline,
  sparklineColor,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: LucideIcon;
  accent: SummaryAccent;
  valueClassName?: string;
  /** Use smaller value type for long text values (e.g. role names). */
  compactValue?: boolean;
  /** Optional 6–12 point trend (e.g. monthly). */
  sparkline?: number[];
  sparklineColor?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-between p-4 transition-colors hover:bg-surface/40 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-xs font-medium text-muted-foreground">
          {accent.dot ? (
            <span className={cn("size-1.5 shrink-0 rounded-full", accent.dot)} />
          ) : null}
          <span className="truncate">{label}</span>
        </span>
        <AccentIcon
          icon={Icon}
          size="sm"
          className={cn("shrink-0", accent.bg, accent.border)}
          iconClassName={accent.icon}
        />
      </div>
      <div className="mt-3 min-w-0 space-y-1 sm:mt-4">
        <p
          className={cn(
            "display font-semibold tracking-tight text-foreground",
            compactValue
              ? "text-base leading-snug sm:text-lg"
              : "text-2xl tabular-nums sm:text-3xl",
            valueClassName,
          )}
        >
          {value}
        </p>
        <p className="text-xs leading-snug text-muted-foreground line-clamp-2">
          {sub}
        </p>
        {sparkline && sparkline.length > 1 ? (
          <Sparkline
            data={sparkline}
            color={sparklineColor ?? "#059669"}
            className="mt-2 opacity-90"
            height={32}
          />
        ) : null}
      </div>
    </div>
  );
}