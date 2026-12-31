import type { LucideIcon } from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { getModuleAccent } from "@/lib/module-accent";
import { cn } from "@/lib/utils";

export function ModuleAccentIcon({
  moduleId,
  icon: Icon,
  size = "md",
  className,
}: {
  moduleId: string;
  icon: LucideIcon;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const tone = getModuleAccent(moduleId);
  return (
    <AccentIcon
      icon={Icon}
      size={size}
      className={cn(tone.bg, tone.border, tone.icon, className)}
      iconClassName={tone.icon}
    />
  );
}