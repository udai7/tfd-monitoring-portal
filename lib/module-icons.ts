import {
  Building2,
  Compass,
  Droplets,
  GraduationCap,
  IndianRupee,
  Layers,
  PawPrint,
  ShieldAlert,
  Sprout,
  TreePine,
  Trees,
  type LucideIcon,
} from "lucide-react";

export const MODULE_ICONS: Record<string, LucideIcon> = {
  plantation: Sprout,
  nursery: TreePine,
  smc: Droplets,
  "soil-moisture": Droplets,
  protection: ShieldAlert,
  wildlife: PawPrint,
  revenue: IndianRupee,
  training: GraduationCap,
  parks: Compass,
  schemes: Layers,
  admin: Building2,
};

export function getModuleIcon(id: string): LucideIcon {
  return MODULE_ICONS[id] ?? Trees;
}
