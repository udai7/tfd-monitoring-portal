"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarClock,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  Plus,
  Search,
} from "lucide-react";
import { ModuleCatalogCard } from "@/components/modules/ModuleCatalogCard";
import { ModuleCreatorDialog } from "@/components/modules/ModuleCreatorDialog";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { getModuleProfile } from "@/lib/module-profiles";
import { usePortalStore } from "@/lib/store";

function AppModulesContent() {
  const router = useRouter();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const { modules, formats, schemes, submissions, users } = usePortalStore();
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"all" | "core" | "custom">("all");

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;
  const canManage = activeUser?.role === "pccf";
  const createParam = searchParams.get("create") === "1";
  const dialogOpen = creatorOpen || (createParam && canManage);

  function handleDialogOpenChange(next: boolean) {
    setCreatorOpen(next);
    if (!next && createParam) {
      router.replace("/app/modules");
    }
  }

  const schemeCountByModule = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of schemes) {
      const seen = new Set<string>();
      for (const att of s.attachedModules) {
        if (!seen.has(att.moduleId)) {
          seen.add(att.moduleId);
          map[att.moduleId] = (map[att.moduleId] ?? 0) + 1;
        }
      }
    }
    return map;
  }, [schemes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.filter((mod) => {
      if (kindFilter === "core" && mod.isCustom) return false;
      if (kindFilter === "custom" && !mod.isCustom) return false;
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.blurb.toLowerCase().includes(q) ||
        mod.focus.toLowerCase().includes(q)
      );
    });
  }, [modules, query, kindFilter]);

  const customCount = modules.filter((m) => m.isCustom).length;

  const summary = [
    {
      label: "Functional modules",
      value: modules.length,
      sub: `${customCount} custom created`,
      icon: Layers,
      accent: {
        bg: "bg-violet-100",
        border: "border-violet-200",
        icon: "text-violet-700",
      },
    },
    {
      label: "Input forms & formats",
      value: formats.length,
      sub: `${formats.filter((f) => f.isCustom).length} custom form(s)`,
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
      label: "Workflow sequence",
      value: "5 tiers",
      sub: "Beat → Range → DFO → SDFO → State",
      icon: FolderKanban,
      accent: {
        bg: "bg-amber-100",
        border: "border-amber-200",
        icon: "text-amber-800",
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Subtle Institutional Header — consistent with Dashboard, Schemes & Approvals */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Monitoring modules
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Browse core divisions or create custom modules with configurable Beat input forms that attach directly to schemes like IGDC and JICA.
          </p>
        </div>

        {canManage ? (
          <Button
            size="sm"
            className="h-9 shrink-0 rounded-full px-4 text-xs font-semibold shadow-2xs"
            onClick={() => setCreatorOpen(true)}
          >
            <Plus className="mr-1.5 size-3.5" />
            Create module
          </Button>
        ) : (
          <p className="max-w-[260px] rounded-xl border border-border/80 bg-card px-3.5 py-2 text-[11px] text-muted-foreground">
            Switch to <strong className="text-foreground">State (PCCF)</strong> in the profile dropdown to create or edit modules.
          </p>
        )}
      </div>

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
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="display text-xl font-semibold tracking-tight">
              Module catalog
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Showing {filtered.length} of {modules.length} workspaces
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Tabs
              value={kindFilter}
              onValueChange={(v) => setKindFilter(v as typeof kindFilter)}
            >
              <TabsList className="h-9 rounded-full border border-border/80 bg-surface/70 p-1">
                <TabsTrigger value="all" className="rounded-full px-3 text-xs">
                  All ({modules.length})
                </TabsTrigger>
                <TabsTrigger value="core" className="rounded-full px-3 text-xs">
                  Core ({modules.length - customCount})
                </TabsTrigger>
                <TabsTrigger value="custom" className="rounded-full px-3 text-xs">
                  Custom ({customCount})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search modules…"
                className="h-9 rounded-full border-border/80 bg-card pl-9 text-sm shadow-2xs"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center">
            <p className="text-sm font-medium text-foreground">
              No modules match your filter.
            </p>
            {kindFilter === "custom" && canManage ? (
              <Button
                size="sm"
                className="mt-4 rounded-full"
                onClick={() => setCreatorOpen(true)}
              >
                <Plus className="mr-1.5 size-3.5" />
                Create your first custom module
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((mod) => {
              const modFormats = formats.filter((f) => f.module === mod.id);
              const profile = getModuleProfile(mod, modFormats, submissions);
              return (
                <ModuleCatalogCard
                  key={mod.id}
                  mod={mod}
                  formatCount={modFormats.length}
                  schemeCount={schemeCountByModule[mod.id] ?? 0}
                  focus={profile.focus}
                />
              );
            })}
          </div>
        )}
      </div>

      {activeUser ? (
        <ModuleCreatorDialog
          open={dialogOpen}
          onOpenChange={handleDialogOpenChange}
          actor={activeUser}
        />
      ) : null}
    </div>
  );
}

export default function AppModulesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
          Loading modules…
        </div>
      }
    >
      <AppModulesContent />
    </Suspense>
  );
}
