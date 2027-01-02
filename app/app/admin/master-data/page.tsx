"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { Database, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BEATS, RANGES } from "@/lib/hierarchy-tree";
import { DISTRICTS, OFFICE_COUNTS } from "@/lib/hierarchy";
import { useAuth } from "@/lib/auth";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";

export default function MasterDataPage() {
  const { user } = useAuth();
  const { modules, formats, schemes, submissions, resetDemoData } =
    usePortalStore();
  const { notify } = useToast();
  const [importNote, setImportNote] = useState("");
  const [csvPreview, setCsvPreview] = useState("");

  if (user?.role !== "pccf") {
    return (
      <p className="text-sm text-muted-foreground">
        Master data configuration is limited to headquarters administrators.
      </p>
    );
  }

  function handleFile(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "").slice(0, 1200);
      setCsvPreview(text);
      setImportNote(
        `Preview loaded: ${file.name} (${file.size} bytes). Import is simulated in this demo.`,
      );
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 border-b border-border/70 pb-6">
        <Database className="size-8 text-primary" />
        <PageHeader />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Districts", value: OFFICE_COUNTS.districts },
          { label: "Subdivisions", value: OFFICE_COUNTS.subdivisions },
          { label: "Ranges", value: RANGES.length },
          { label: "Beats", value: BEATS.length },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="display text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <Section title="Districts & subdivisions">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {DISTRICTS.map((d) => (
            <li key={d.id} className="rounded-lg border border-border/80 px-3 py-2">
              <span className="font-medium">{d.name}</span>
              <span className="text-muted-foreground">
                {" "}
                — {d.subdivisions.length} subdivisions
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Configured modules, forms & schemes">
        <p className="text-sm text-muted-foreground">
          {modules.length} modules ({modules.filter((m) => m.isCustom).length} custom) ·{" "}
          {formats.length} input forms ({formats.filter((f) => f.isCustom).length} custom) ·{" "}
          {schemes.length} schemes · {submissions.length} tracked submissions.
        </p>
        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            className="rounded-full border-rose-200 text-xs text-rose-700 hover:bg-rose-50"
            onClick={() => {
              resetDemoData();
              notify({
                title: "Demo data reset",
                description:
                  "Restored default modules, formats, schemes, and sample submissions.",
                tone: "info",
              });
            }}
          >
            Reset demo data to defaults
          </Button>
        </div>
      </Section>

      <Section title="CSV / Excel migration preview">
        <div className="space-y-3">
          <Label htmlFor="import-file">Upload register extract</Label>
          <Input
            id="import-file"
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
          <Button type="button" variant="outline" className="gap-2">
            <Upload className="size-4" />
            Validate columns (demo)
          </Button>
          {importNote ? <p className="text-sm text-emerald-800">{importNote}</p> : null}
          {csvPreview ? (
            <pre className="max-h-40 overflow-auto rounded-lg bg-muted p-3 text-xs">
              {csvPreview}
            </pre>
          ) : null}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function PageHeader() {
  return (
    <div>
      <h1 className="display text-2xl font-semibold">Master data</h1>
      <p className="text-sm text-muted-foreground">
        Offices, modules, indicators, and historical import preview.
      </p>
    </div>
  );
}