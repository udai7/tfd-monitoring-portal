"use client";

import { ComparisonBarChart } from "@/components/charts/ComparisonBarChart";
import { ChartPanel } from "@/components/charts/ChartPanel";
import { MatrixHeatmap } from "@/components/charts/MatrixHeatmap";
import { PeriodComparisonChart } from "@/components/charts/PeriodComparisonChart";
import { StackedCompositionChart } from "@/components/charts/StackedCompositionChart";
import { VarianceBarChart } from "@/components/charts/VarianceBarChart";
import {
  compositionSegments,
  districtTargetAchievement,
  districtVariance,
  moduleMonthHeatmap,
  periodComparisonSeries,
  stackedCompositionByDistrict,
  type PeriodCompareMode,
} from "@/lib/analytics";
import type { ModuleId } from "@/lib/types";
import { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FY_MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];

export function ModuleAnalyticsPanel({ moduleId }: { moduleId: ModuleId }) {
  const [granularity, setGranularity] = useState<"district" | "subdivision">("district");
  const [periodMode, setPeriodMode] = useState<PeriodCompareMode>("qoq");

  const comparison = districtTargetAchievement(moduleId, granularity);
  const variance = districtVariance(moduleId, granularity);
  const heatCells = useMemo(() => moduleMonthHeatmap(moduleId), [moduleId]);
  const districts = [...new Set(heatCells.map((c) => c.row))];
  const stacked = useMemo(
    () => stackedCompositionByDistrict(moduleId, granularity),
    [moduleId, granularity],
  );
  const segments = compositionSegments(moduleId);
  const periodData = useMemo(
    () => periodComparisonSeries(periodMode, moduleId),
    [periodMode, moduleId],
  );

  return (
    <div className="space-y-6">
      <Tabs value={granularity} onValueChange={(v) => setGranularity(v as typeof granularity)}>
        <TabsList className="h-9 rounded-full">
          <TabsTrigger value="district" className="text-xs">
            By district
          </TabsTrigger>
          <TabsTrigger value="subdivision" className="text-xs">
            By block / subdivision
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <ComparisonBarChart data={comparison} className="h-[300px]" />
      <VarianceBarChart data={variance} className="h-[260px]" />

      {stacked && segments ? (
        <ChartPanel
          title="Achievement composition by district"
          description={`Stacked physical achievement (${segments.map((s) => s.label).join(", ")}) — demo splits from module returns.`}
        >
          <StackedCompositionChart data={stacked} />
        </ChartPanel>
      ) : null}

      <ChartPanel
        title="Period comparison"
        description="Month-on-month, quarter-on-quarter, or year-on-year physical attainment (demo series)."
        action={
          <Tabs
            value={periodMode}
            onValueChange={(v) => setPeriodMode(v as PeriodCompareMode)}
          >
            <TabsList className="h-8 rounded-full">
              <TabsTrigger value="mom" className="text-xs">
                MoM
              </TabsTrigger>
              <TabsTrigger value="qoq" className="text-xs">
                QoQ
              </TabsTrigger>
              <TabsTrigger value="yoy" className="text-xs">
                YoY
              </TabsTrigger>
            </TabsList>
          </Tabs>
        }
      >
        <PeriodComparisonChart data={periodData} mode={periodMode} />
      </ChartPanel>

      <div>
        <p className="mb-2 text-sm font-semibold">Monthly activity intensity</p>
        <MatrixHeatmap
          rows={districts}
          cols={FY_MONTHS}
          max={100}
          values={heatCells.map((c) => ({
            row: c.row,
            col: c.month,
            value: c.value,
            hint: `${c.value}% achievement`,
          }))}
        />
      </div>
    </div>
  );
}