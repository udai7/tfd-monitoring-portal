"use client";

import { useState } from "react";
import { UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/hierarchy";
import { usePortalStore } from "@/lib/store";
import type { Role } from "@/lib/types";

export default function AdminUsersPage() {
  const { user } = useAuth();
  const { users, updateUser, appendAudit } = usePortalStore();
  const [notice, setNotice] = useState("");

  if (user?.role !== "pccf") {
    return (
      <p className="text-sm text-muted-foreground">
        User management is restricted to PCCF / headquarters administrators.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-border/70 pb-6">
        <UserCog className="size-8 text-primary" />
        <div>
          <h1 className="display text-2xl font-semibold">User management</h1>
          <p className="text-sm text-muted-foreground">
            Assign roles and jurisdictions for demo accounts (persisted locally).
          </p>
        </div>
      </div>

      {notice ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
          {notice}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Office</TableHead>
              <TableHead>District</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell>
                  <Select
                    value={u.role}
                    onValueChange={(v) => {
                      updateUser(u.id, { role: v as Role });
                      appendAudit({
                        actor: user.name,
                        role: ROLE_LABEL.pccf,
                        action: "User role updated",
                        target: u.email,
                        details: v,
                      });
                      setNotice(`Updated role for ${u.name}`);
                    }}
                  >
                    <SelectTrigger className="h-8 w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                        <SelectItem key={r} value={r}>
                          {ROLE_LABEL[r]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>{u.office}</TableCell>
                <TableCell>{u.district}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const cleanName = u.name.replace(/\s*\(active\)$/i, "");
                      updateUser(u.id, { name: cleanName });
                      setNotice(`Verified active status for ${cleanName}`);
                    }}
                  >
                    Mark active
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}