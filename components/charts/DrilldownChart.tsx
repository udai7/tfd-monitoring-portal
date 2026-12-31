"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ComparisonBarChart } from "@/components/charts/ComparisonBarChart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  drilldownBarData,
  type DrillLevel,
} from "@/lib/analytics";
import { DISTRICTS } from "@/lib/hierarchy";
import type { ModuleId } from "@/lib/types";

export function DrilldownChart({ moduleId }: { moduleId?: ModuleId }) {
  const [level, setLevel] = useState<DrillLevel>("state");
  const [district, setDistrict] = useState<string>();
  const [subdivision, setSubdivision] = useState<string>();
  const [range, setRange] = useState<string>();

  const selectedDistrictObj = DISTRICTS.find((d) => d.name === district);
  const subdivisions = selectedDistrictObj?.subdivisions ?? [];

  const data = drilldownBarData(level, { district, subdivision, range }, moduleId).map(
    (d) => ({ label: d.name, target: d.target, achieved: d.achieved }),
  );

  const crumbs: { label: string; onClick?: () => void }[] = [
    {
      label: "State",
      onClick: () => {
        setLevel("state");
        setDistrict(undefined);
        setSubdivision(undefined);
        setRange(undefined);
      },
    },
  ];
  if (district) {
    crumbs.push({
      label: district,
      onClick: () => {
        setLevel("district");
        setSubdivision(undefined);
        setRange(undefined);
      },
    });
  }
  if (subdivision) {
    crumbs.push({
      label: subdivision,
      onClick: () => {
        setLevel("subdivision");
        setRange(undefined);
      },
    });
  }
  if (range) crumbs.push({ label: range });

  function handleDistrictChange(val: string) {
    if (val === "all") {
      setLevel("state");
      setDistrict(undefined);
      setSubdivision(undefined);
      setRange(undefined);
      return;
    }
    setDistrict(val);
    setSubdivision(undefined);
    setRange(undefined);
    setLevel("district");
  }

  function handleSubdivisionChange(val: string) {
    if (val === "all") {
      setSubdivision(undefined);
      setRange(undefined);
      setLevel(district ? "district" : "state");
      return;
    }
    setSubdivision(val);
    setRange(undefined);
    setLevel("subdivision");
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          {crumbs.map((c, i) => (
            <span key={c.label} className="flex items-center gap-1">
              {i > 0 ? <ChevronRight className="size-3" /> : null}
              {c.onClick ? (
                <button
                  type="button"
                  onClick={c.onClick}
                  className="font-medium text-primary hover:underline"
                >
                  {c.label}
                </button>
              ) : (
                <span className="font-semibold text-foreground">{c.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={district ?? "all"} onValueChange={handleDistrictChange}>
            <SelectTrigger className="h-8 w-36 rounded-full border-border/80 bg-surface/50 text-xs">
              <SelectValue placeholder="District" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All districts</SelectItem>
              {DISTRICTS.map((d) => (
                <SelectItem key={d.id} value={d.name}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {district && subdivisions.length > 0 ? (
            <Select
              value={subdivision ?? "all"}
              onValueChange={handleSubdivisionChange}
            >
              <SelectTrigger className="h-8 w-40 rounded-full border-border/80 bg-surface/50 text-xs">
                <SelectValue placeholder="Block / SDFO" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All blocks</SelectItem>
                {subdivisions.map((s) => (
                  <SelectItem key={s.id} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
        </div>
      </div>

      <ComparisonBarChart data={data} colorByPerformance={false} />

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>
          Showing {data.length} {level === "state" ? "districts" : level === "district" ? "blocks / subdivisions" : "ranges"}.
        </span>
        {district ? (
          <Link
            href={`/app/modules/${moduleId ?? "plantation"}`}
            className="font-medium text-primary hover:underline"
          >
            Open module workspace →
          </Link>
        ) : null}
      </div>
    </div>
  );
}