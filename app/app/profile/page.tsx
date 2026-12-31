"use client";

import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  FileSpreadsheet,
  FileStack,
  Landmark,
  Mail,
  MapPin,
  Network,
  ShieldCheck,
  Trees,
  UserRound,
} from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { StatusChip } from "@/components/StatusChip";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/hierarchy";
import { getJurisdictionTierAccent } from "@/lib/jurisdiction-accent";
import { getRoleAccent } from "@/lib/role-accent";
import { getStatusAccent } from "@/lib/status-accent";
import { usePortalStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLE_MANDATE: Record<Role, string[]> = {
  beat: [
    "Prepare and submit monthly field returns across applicable formats.",
    "File formal Nil returns with remarks when zero activity occurs.",
    "Respond to Range Officer return remarks and resubmit corrections.",
  ],
  range: [
    "Verify Beat-level submissions and supporting field evidence.",
    "Return incomplete or inconsistent entries with timestamped remarks.",
    "Forward verified Range consolidations to the Sub-Divisional office.",
  ],
  sdfo: [
    "Consolidate Range submissions within the Sub-Division.",
    "Flag anomalies against annual targets before District review.",
    "Clear verified returns forward to the Divisional Forest Officer.",
  ],
  dfo: [
    "Review Sub-Divisional compilations against District annual targets.",
    "Generate District monthly sitting packs for departmental review.",
    "Forward cleared District returns to PCCF / State Headquarters.",
  ],
  pccf: [
    "Oversee statewide reporting compliance across all Forest Districts.",
    "Grant final State-level clearance for the monthly sitting cycle.",
    "Access consolidated statewide packs and scheme-level abstracts.",
  ],
};

const MANDATE_ICON = ["text-emerald-600", "text-sky-600", "text-amber-600"];

const TIER_ICON: Record<string, typeof Landmark> = {
  State: Trees,
  District: Landmark,
  Subdivision: Network,
  Range: MapPin,
  Beat: UserRound,
};

export default function ProfilePage() {
  const { user } = useAuth();
  const { submissionsForUser, pendingForUser, notificationPrefs, setNotificationPrefs } =
    usePortalStore();
  if (!user) return null;

  const roleAccent = getRoleAccent(user.role);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const all = submissionsForUser(user);
  const pending = pendingForUser(user);
  const cleared = all.filter(
    (s) => s.status === "approved" || s.status === "nil",
  ).length;

  const jurisdictionParts = [
    {
      tier: "State",
      value: "Tripura Forest Department",
    },
    {
      tier: "District",
      value:
        user.district === "State"
          ? "All Districts (Statewide)"
          : user.district,
    },
    ...(user.subdivision
      ? [{ tier: "Subdivision", value: user.subdivision }]
      : []),
    ...(user.range ? [{ tier: "Range", value: user.range }] : []),
    ...(user.beat ? [{ tier: "Beat", value: user.beat }] : []),
  ];

  const summary = [
    {
      label: "Clearance tier",
      value: ROLE_LABEL[user.role],
      sub: user.office,
      icon: ShieldCheck,
      accent: {
        bg: roleAccent.iconBg,
        border: roleAccent.iconBorder,
        icon: roleAccent.icon,
      },
    },
    {
      label: "Tracked returns",
      value: all.length,
      sub: "In your jurisdiction",
      icon: FileStack,
      accent: {
        bg: "bg-indigo-100",
        border: "border-indigo-200",
        icon: "text-indigo-700",
      },
    },
    {
      label: "Awaiting action",
      value: pending.length,
      sub: "Pending at this desk",
      icon: Clock3,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
        dot: "bg-sky-500",
      },
    },
    {
      label: "Cleared & nil",
      value: cleared,
      sub: "Verified this cycle",
      icon: CheckCircle2,
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
        dot: "bg-emerald-600",
      },
    },
  ];

  const mandates = ROLE_MANDATE[user.role] ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <AccentIcon
              icon={UserRound}
              size="sm"
              className={cn(roleAccent.iconBg, roleAccent.iconBorder)}
              iconClassName={roleAccent.icon}
            />
            <Badge
              variant="outline"
              className={cn("rounded-full text-[10px] font-semibold", roleAccent.badge)}
            >
              {ROLE_LABEL[user.role]}
            </Badge>
          </div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Profile & jurisdiction
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Assigned officer credentials, administrative scope, and clearance
            mandate.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-full border-violet-200 bg-violet-50 px-4 text-xs font-medium text-violet-800 shadow-2xs hover:bg-violet-100"
          >
            <Link href="/app/reports">
              <FileSpreadsheet className="mr-1.5 size-3.5 text-violet-700" />
              Consolidated reports
            </Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
          >
            <Link href="/app/approvals">
              Approvals inbox
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      <section
        aria-label="Officer scope summary"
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
            compactValue={typeof item.value === "string" && item.value.length > 10}
          />
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card
          className={cn(
            "overflow-hidden border-border/80 border-t-4 bg-card shadow-2xs",
            roleAccent.stripe.replace("border-l-", "border-t-"),
          )}
        >
          <CardHeader className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-center">
            <Avatar
              className={cn("size-16 border-2 shadow-sm", roleAccent.avatar)}
            >
              <AvatarFallback
                className={cn(
                  "display text-xl font-semibold",
                  roleAccent.avatar,
                )}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="display text-2xl">{user.name}</CardTitle>
                <Badge
                  variant="outline"
                  className={cn(
                    "rounded-full text-xs font-medium",
                    roleAccent.badge,
                  )}
                >
                  <ShieldCheck className="mr-1 size-3" />
                  {ROLE_LABEL[user.role]}
                </Badge>
              </div>
              <CardDescription className="text-sm">{user.title}</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pt-6">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5">
                <AccentIcon
                  icon={Building2}
                  size="sm"
                  className="border-emerald-200 bg-emerald-100"
                  iconClassName="text-emerald-700"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Assigned office
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                    {user.office}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-sky-200/80 bg-sky-50/50 p-3.5">
                <AccentIcon
                  icon={Mail}
                  size="sm"
                  className="border-sky-200 bg-sky-100"
                  iconClassName="text-sky-700"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Official email
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200/70 bg-amber-50/30 p-4">
              <div className="mb-3 flex items-center gap-2">
                <AccentIcon
                  icon={MapPin}
                  size="sm"
                  className="border-amber-200 bg-amber-100"
                  iconClassName="text-amber-800"
                />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Administrative jurisdiction
                </p>
              </div>
              <div className="space-y-2">
                {jurisdictionParts.map((part) => {
                  const tierTone = getJurisdictionTierAccent(part.tier);
                  const TierIcon = TIER_ICON[part.tier] ?? MapPin;
                  return (
                    <div
                      key={part.tier}
                      className={cn(
                        "flex items-center justify-between gap-4 rounded-lg border px-3.5 py-2.5 text-sm",
                        tierTone.iconBorder,
                        "bg-card",
                      )}
                    >
                      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <span
                          className={cn("size-1.5 rounded-full", tierTone.dot)}
                        />
                        <AccentIcon
                          icon={TierIcon}
                          size="sm"
                          className={cn(
                            "size-7 rounded-md",
                            tierTone.iconBg,
                            tierTone.iconBorder,
                          )}
                          iconClassName={tierTone.icon}
                        />
                        {part.tier}
                      </span>
                      <span className="font-medium text-foreground">
                        {part.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/80 border-l-4 border-l-violet-500 bg-card shadow-2xs">
            <CardHeader className="pb-3">
              <CardTitle className="display flex items-center gap-2 text-lg font-semibold">
                <AccentIcon
                  icon={ShieldCheck}
                  size="sm"
                  className="border-violet-200 bg-violet-100"
                  iconClassName="text-violet-700"
                />
                Clearance mandate
              </CardTitle>
              <CardDescription className="text-xs">
                Authorised actions for {ROLE_LABEL[user.role]} in the 5-tier
                workflow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {mandates.map((item, i) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-surface/40 px-3.5 py-2.5 text-sm text-foreground/90"
                  >
                    <CheckCircle2
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        MANDATE_ICON[i % MANDATE_ICON.length],
                      )}
                    />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="display flex items-center gap-2 text-lg font-semibold">
                  <AccentIcon
                    icon={FileStack}
                    size="sm"
                    className="border-sky-200 bg-sky-100"
                    iconClassName="text-sky-700"
                  />
                  Recent jurisdiction activity
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest submissions within your scope
                </CardDescription>
              </div>
              <Link
                href="/app/approvals"
                className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                View all
                <ArrowRight className="size-3" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {all.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/app/formats/${item.formatId}`}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border border-l-4 border-border/70 bg-surface/35 px-3.5 py-2.5 transition-colors hover:border-border hover:bg-surface/80",
                    getStatusAccent(item.status).stripe,
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      Format {item.formatId.toUpperCase()} · {item.office}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.period}
                    </p>
                  </div>
                  <StatusChip status={item.status} />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="border-border/80 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg">Notification preferences</CardTitle>
          <CardDescription className="text-xs">
            Email/SMS toggles are placeholders until messaging integrations are live.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["deadlineReminders", "Deadline reminders"],
              ["approvalAlerts", "Approval alerts"],
              ["email", "Email notifications"],
              ["sms", "SMS notifications"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={notificationPrefs[key]}
                onChange={(e) =>
                  setNotificationPrefs({ [key]: e.target.checked })
                }
              />
              {label}
            </label>
          ))}
        </CardContent>
      </Card>

      {user.role === "pccf" ? (
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/app/admin/users">User management</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/app/admin/master-data">Master data</Link>
          </Button>
        </div>
      ) : null}
    </div>
  );
}