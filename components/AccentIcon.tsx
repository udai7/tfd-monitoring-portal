import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function AccentIcon({
  icon: Icon,
  className,
  iconClassName,
  size = "md",
}: {
  icon: LucideIcon;
  className?: string;
  iconClassName?: string;
  size?: "sm" | "md" | "lg";
}) {
  const box =
    size === "sm" ? "size-8 rounded-lg" : size === "lg" ? "size-11 rounded-2xl" : "size-9 rounded-xl";
  const iconSize = size === "sm" ? "size-3.5" : size === "lg" ? "size-5" : "size-4";

  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center border shadow-2xs",
        box,
        className,
      )}
    >
      <Icon className={cn(iconSize, iconClassName)} />
    </span>
  );
}