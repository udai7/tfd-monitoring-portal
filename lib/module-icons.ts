import {
  Building2,
  ClipboardList,
  Compass,
  Droplets,
  Flame,
  GraduationCap,
  HeartPulse,
  IndianRupee,
  Layers,
  Leaf,
  Map as MapIcon,
  Microscope,
  PawPrint,
  ShieldAlert,
  Sprout,
  TreePine,
  Trees,
  type LucideIcon,
} from "lucide-react";
import type { ModuleIconKey } from "./types";

export const ICON_BY_KEY: Record<ModuleIconKey, LucideIcon> = {
  sprout: Sprout,
  "tree-pine": TreePine,
  droplets: Droplets,
  "shield-alert": ShieldAlert,
  "paw-print": PawPrint,
  "indian-rupee": IndianRupee,
  "graduation-cap": GraduationCap,
  compass: Compass,
  layers: Layers,
  "building-2": Building2,
  leaf: Leaf,
  flame: Flame,
  map: MapIcon,
  "clipboard-list": ClipboardList,
  microscope: Microscope,
  "heart-pulse": HeartPulse,
};

export const MODULE_ICON_OPTIONS: { key: ModuleIconKey; label: string; Icon: LucideIcon }[] = [
  { key: "sprout", label: "Sprout", Icon: Sprout },
  { key: "tree-pine", label: "Pine", Icon: TreePine },
  { key: "leaf", label: "Leaf", Icon: Leaf },
  { key: "droplets", label: "Water", Icon: Droplets },
  { key: "shield-alert", label: "Shield", Icon: ShieldAlert },
  { key: "paw-print", label: "Wildlife", Icon: PawPrint },
  { key: "flame", label: "Fire", Icon: Flame },
  { key: "map", label: "Map", Icon: MapIcon },
  { key: "indian-rupee", label: "Revenue", Icon: IndianRupee },
  { key: "graduation-cap", label: "Training", Icon: GraduationCap },
  { key: "compass", label: "Parks", Icon: Compass },
  { key: "microscope", label: "Research", Icon: Microscope },
  { key: "heart-pulse", label: "Health", Icon: HeartPulse },
  { key: "clipboard-list", label: "Records", Icon: ClipboardList },
  { key: "layers", label: "Schemes", Icon: Layers },
  { key: "building-2", label: "Admin", Icon: Building2 },
];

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

export function getModuleIcon(idOrKey: string, iconKey?: ModuleIconKey): LucideIcon {
  if (iconKey && ICON_BY_KEY[iconKey]) return ICON_BY_KEY[iconKey];
  if (ICON_BY_KEY[idOrKey as ModuleIconKey]) return ICON_BY_KEY[idOrKey as ModuleIconKey];
  return MODULE_ICONS[idOrKey] ?? Trees;
}
