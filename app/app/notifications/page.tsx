"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  BellRing,
  CheckCheck,
  Clock3,
  Inbox,
  MailOpen,
  Search,
  Sparkles,
} from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getNoticeAccent } from "@/lib/notice-accent";
import { usePortalStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const { notices, markNoticeRead, markAllNoticesRead } = usePortalStore();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [query, setQuery] = useState("");

  const items = notices;

  const unreadCount = items.filter((n) => n.unread).length;
  const readCount = items.length - unreadCount;

  const visible = useMemo(() => {
    const base = tab === "unread" ? items.filter((n) => n.unread) : items;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q),
    );
  }, [items, tab, query]);

  const summary = [
    {
      label: "Total notices",
      value: items.length,
      sub: "Current reporting cycle",
      icon: Inbox,
      accent: {
        bg: "bg-slate-100",
        border: "border-slate-200",
        icon: "text-slate-700",
      },
    },
    {
      label: "Unread",
      value: unreadCount,
      sub: "Needs attention",
      icon: BellRing,
      accent: {
        bg: "bg-rose-100",
        border: "border-rose-200",
        icon: "text-rose-700",
        dot: "bg-rose-500",
      },
    },
    {
      label: "Actionable alerts",
      value: items.filter((n) => n.href.includes("approvals")).length,
      sub: "Clearance & reviews",
      icon: Clock3,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
        dot: "bg-sky-500",
      },
    },
    {
      label: "Acknowledged",
      value: readCount,
      sub: "Marked as read",
      icon: MailOpen,
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
        dot: "bg-emerald-600",
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <AccentIcon
              icon={Bell}
              size="sm"
              className="border-rose-200 bg-rose-100"
              iconClassName="text-rose-700"
            />
            <Badge
              variant="outline"
              className="rounded-full border-rose-200 bg-rose-50 text-[10px] font-semibold text-rose-800"
            >
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
            </Badge>
          </div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Notifications
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Submissions, returned formats, clearances, and departmental
            compilations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notices…"
              className="h-9 rounded-full border-border/80 bg-card pl-9 text-sm shadow-2xs"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-full border-emerald-200 bg-emerald-50 px-4 text-xs font-medium text-emerald-800 shadow-2xs hover:bg-emerald-100"
            disabled={unreadCount === 0}
            onClick={() => markAllNoticesRead()}
          >
            <CheckCheck className="mr-1.5 size-3.5 text-emerald-700" />
            Mark all read
          </Button>
        </div>
      </div>

      <section
        aria-label="Notifications summary"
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as "all" | "unread")}
        >
          <TabsList className="h-9 rounded-full border border-border/80 bg-surface/70 p-1">
            <TabsTrigger
              value="all"
              className="gap-1.5 rounded-full px-4 text-xs data-[state=active]:bg-slate-700 data-[state=active]:text-white data-[state=active]:shadow-sm"
            >
              <Inbox className="size-3.5 opacity-80" />
              <span>All notices</span>
              <span className="tabular-nums opacity-75">{items.length}</span>
            </TabsTrigger>
            <TabsTrigger
              value="unread"
              className="gap-1.5 rounded-full px-4 text-xs data-[state=active]:bg-rose-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
            >
              <Sparkles className="size-3.5 opacity-80" />
              <span>Unread</span>
              <span className="tabular-nums opacity-75">{unreadCount}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <p className="text-xs font-medium tabular-nums text-muted-foreground">
          Showing {visible.length} of {items.length} notices
        </p>
      </div>

      {visible.length > 0 ? (
        <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          {visible.map((notice) => {
            const tone = getNoticeAccent(notice);
            const Icon = tone.icon;
            return (
              <Link
                key={notice.id}
                href={notice.href}
                onClick={() => {
                  if (notice.unread) markNoticeRead(notice.id);
                }}
                className={cn(
                  "group flex flex-col justify-between gap-4 border-l-[3px] p-4 transition-colors hover:bg-surface/45 sm:flex-row sm:items-center sm:px-5 sm:py-4",
                  tone.stripe,
                  notice.unread ? tone.rowBg : "bg-card",
                )}
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <AccentIcon
                    icon={Icon}
                    className={cn(
                      tone.iconBg,
                      tone.iconBorder,
                      notice.unread && "ring-2 ring-offset-1 ring-rose-200/80",
                    )}
                    iconClassName={tone.iconColor}
                  />
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full px-2 py-0 text-[10px] font-semibold",
                          tone.tagClass,
                        )}
                      >
                        {tone.tag}
                      </Badge>
                      {notice.unread && (
                        <Badge className="h-5 rounded-full bg-rose-500 px-1.5 text-[10px] hover:bg-rose-500">
                          New
                        </Badge>
                      )}
                    </div>
                    <p className="display text-sm font-semibold text-foreground sm:text-base">
                      {notice.title}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {notice.body}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 pl-12 sm:justify-end sm:pl-4">
                  <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground">
                    <Clock3 className="size-3 text-slate-400" />
                    {notice.at}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-primary transition-colors group-hover:bg-emerald-100">
                    Open
                    <ArrowUpRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card py-14 text-center">
          <AccentIcon
            icon={MailOpen}
            size="lg"
            className="border-emerald-200 bg-emerald-50"
            iconClassName="text-emerald-700"
          />
          <p className="text-sm text-muted-foreground">
            You are all caught up—no unread notifications match your filter.
          </p>
        </div>
      )}
    </div>
  );
}