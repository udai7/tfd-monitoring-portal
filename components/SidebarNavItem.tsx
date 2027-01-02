"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { LinkSpinner } from "@/components/LinkSpinner";
import { Badge } from "@/components/ui/badge";
import type { NavAccent } from "@/lib/nav-accent";
import { cn } from "@/lib/utils";

export function SidebarNavItem({
  href,
  label,
  icon: Icon,
  accent,
  active,
  badge,
  badgeClassName,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  accent: NavAccent;
  active: boolean;
  badge?: number;
  badgeClassName?: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group flex items-center gap-3 rounded-xl border border-transparent border-l-[3px] px-2.5 py-2 text-sm font-medium transition-all duration-150",
        active
          ? cn(
              accent.stripe,
              accent.activeBg,
              "text-foreground shadow-2xs ring-1",
              accent.activeRing,
            )
          : "border-l-transparent text-muted-foreground hover:border-l-transparent hover:bg-card/80 hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-lg border shadow-2xs transition-transform duration-150 group-hover:scale-[1.02]",
          accent.iconBg,
          accent.iconBorder,
        )}
      >
        <Icon className={cn("size-4", accent.icon)} />
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <LinkSpinner
        className={accent.icon}
        fallback={
          badge !== undefined && badge > 0 ? (
            <Badge
              variant="outline"
              className={cn(
                "h-5 rounded-full px-1.5 text-[10px] font-bold tabular-nums",
                badgeClassName ?? "border-sky-200 bg-sky-100 text-sky-800",
              )}
            >
              {badge}
            </Badge>
          ) : null
        }
      />
    </Link>
  );
}
