"use client";

import { ScrollText } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePortalStore } from "@/lib/store";
import { useMemo, useState } from "react";

export default function AuditLogPage() {
  const { auditLog } = usePortalStore();
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return auditLog;
    return auditLog.filter(
      (e) =>
        e.action.toLowerCase().includes(query) ||
        e.actor.toLowerCase().includes(query) ||
        e.target.toLowerCase().includes(query),
    );
  }, [auditLog, q]);

  return (
    <div className="space-y-6">
      <ArchiveHeader icon={ScrollText} title="Activity & audit log" description="Cross-module actions recorded on this device." />
      <Input
        placeholder="Filter by actor, action, or target…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="max-w-md"
      />
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No audit events yet. Clear approvals or submit entries to populate the log.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="whitespace-nowrap text-xs tabular-nums">
                    {new Date(e.at).toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell>{e.actor}</TableCell>
                  <TableCell>{e.role}</TableCell>
                  <TableCell className="font-medium">{e.action}</TableCell>
                  <TableCell>{e.target}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-muted-foreground">
                    {e.details}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ArchiveHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof ScrollText;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-border/70 pb-6">
      <Icon className="size-8 text-primary" />
      <div>
        <h1 className="display text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}