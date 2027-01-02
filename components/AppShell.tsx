"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileStack,
  FolderOpen,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Trees,
  Users,
} from "lucide-react";
import { LinkSpinner } from "@/components/LinkSpinner";
import { SidebarNavItem } from "@/components/SidebarNavItem";
import { getNavAccent } from "@/lib/nav-accent";
import { getRoleAccent } from "@/lib/role-accent";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/lib/auth";
import { ROLE_LABEL, ROLE_SHORT_LABEL, WORKFLOW_CHAIN } from "@/lib/hierarchy";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/app/schemes", label: "Schemes", icon: Trees },
  { href: "/app/modules", label: "Modules", icon: Layers },
  { href: "/app/reports", label: "Reports", icon: FileStack },
  { href: "/app/documents", label: "Documents", icon: FolderOpen },
  { href: "/app/notifications", label: "Notices", icon: Bell },
  { href: "/app/audit-log", label: "Audit log", icon: ShieldCheck },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user: authUser, sessionKey, ready, switchUser, logout } = useAuth();
  const { users, notices, pendingCountForUser } = usePortalStore();
  const { notify } = useToast();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Resolve live user from store so edits in /app/admin/users reflect immediately
  const user: User | null = authUser
    ? (users.find((u) => u.id === sessionKey) ??
      users.find((u) => u.id === authUser.id) ??
      users.find((u) => u.role === authUser.role) ??
      authUser)
    : null;

  const unread = notices.filter((n) => n.unread).length;

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">
        Opening the monitoring desk…
      </div>
    );
  }

  const pendingCount = pendingCountForUser(user);
  const roleAccent = getRoleAccent(user.role);

  // Order demo profiles in exact workflow sequence: Beat → Range → DFO → SDFO → State (PCCF)
  const sortedProfiles = [...users].sort(
    (a, b) => WORKFLOW_CHAIN.indexOf(a.role) - WORKFLOW_CHAIN.indexOf(b.role),
  );

  function handleSwitchProfile(target: User) {
    if (target.id === user?.id) return;
    switchUser(target.id);
    const count = pendingCountForUser(target);
    notify({
      title: `Switched to ${ROLE_LABEL[target.role]}`,
      description: `${target.office} · ${count} item(s) waiting at this desk.`,
      tone: "info",
    });
  }

  function handleSignOut() {
    setSigningOut(true);
    logout();
    router.push("/login");
  }

  const sidebarContent = (
    <div className="flex h-full min-h-0 flex-col bg-gradient-to-b from-sidebar via-sidebar to-emerald-50/40 text-sidebar-foreground dark:to-sidebar">
      {/* Brand Header */}
      <div className="relative shrink-0 border-b border-sidebar-border px-5 pb-4 pt-4">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-lime-500"
        />
        <Link
          href="/"
          className="flex items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <span className="relative grid size-10 place-items-center rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-800 shadow-sm">
            <Trees className="size-[18px]" />
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-sidebar bg-sky-500" />
          </span>
          <div className="leading-tight">
            <span className="display block text-base font-semibold tracking-tight text-foreground">
              TFD <span className="text-primary">Monitor</span>
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-muted-foreground">
              Tripura Forest Dept.
            </span>
          </div>
          <LinkSpinner className="ml-auto text-primary" />
        </Link>
      </div>

      {/* Clean Navigation (no individual module names) */}
      <nav
        aria-label="Workspace navigation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]"
      >
        <div className="space-y-1">
          <p className="flex items-center gap-2 px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Workspace
          </p>
          {NAV.map((item) => {
            const active =
              item.href === "/app"
                ? path === "/app"
                : path === item.href || path.startsWith(`${item.href}/`);
            const badge =
              item.href === "/app/approvals"
                ? pendingCount
                : item.href === "/app/notifications"
                  ? unread
                  : undefined;
            const badgeClassName =
              item.href === "/app/notifications"
                ? "border-rose-200 bg-rose-100 text-rose-800"
                : "border-sky-200 bg-sky-100 text-sky-800";

            return (
              <SidebarNavItem
                key={item.href}
                href={item.href}
                label={
                  item.href === "/app/approvals" && user.role === "beat"
                    ? "My submissions"
                    : item.label
                }
                icon={item.icon}
                accent={getNavAccent(item.href)}
                active={active}
                badge={badge}
                badgeClassName={badge ? badgeClassName : undefined}
                onNavigate={() => setOpen(false)}
              />
            );
          })}
        </div>
      </nav>

      {/* Pinned Officer Footer */}
      <div className="shrink-0 border-t border-sidebar-border bg-sidebar/95 p-3 backdrop-blur-sm">
        <div
          className={cn(
            "rounded-xl border border-l-[3px] bg-card p-3 shadow-2xs",
            roleAccent.stripe,
          )}
        >
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Avatar className={cn("size-8 border", roleAccent.avatar)}>
                <AvatarFallback
                  className={cn("text-xs font-semibold", roleAccent.avatar)}
                >
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-500"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {ROLE_LABEL[user.role]} · {user.office}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            loading={signingOut}
            className="mt-3 w-full justify-center gap-1.5 rounded-lg text-xs transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
            onClick={handleSignOut}
          >
            {signingOut ? (
              "Signing out…"
            ) : (
              <>
                <LogOut className="size-3.5" />
                Sign out
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface/40 text-foreground lg:grid lg:h-screen lg:grid-cols-[276px_1fr] lg:overflow-hidden">
      {/* Desktop Independent Sidebar */}
      <aside className="hidden h-full min-h-0 border-r border-sidebar-border bg-sidebar shadow-[4px_0_24px_-12px_rgba(21,128,61,0.12)] lg:block">
        {sidebarContent}
      </aside>

      {/* Right Pane with Independent Scroll */}
      <div className="flex min-w-0 flex-col lg:h-full lg:overflow-y-auto lg:overscroll-contain">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Open navigation"
                  >
                    <Menu className="size-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Navigation</SheetTitle>
                  </SheetHeader>
                  {sidebarContent}
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                  roleAccent.badge,
                )}
              >
                <ShieldCheck className="size-3.5" />
                {ROLE_LABEL[user.role]}
              </Badge>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {user.office} ·{" "}
                {user.district === "State"
                  ? "State Headquarters"
                  : `${user.district} District`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Button
              asChild
              variant="outline"
              size="sm"
              className="relative rounded-full px-3"
            >
              <Link href="/app/notifications" aria-label="Notifications">
                <LinkSpinner fallback={<Bell className="size-4" />} />
                <span className="hidden sm:inline">Notices</span>
                {unread > 0 && (
                  <Badge className="ml-1 h-4 rounded-full px-1.5 text-[10px]">
                    {unread}
                  </Badge>
                )}
              </Link>
            </Button>

            {/* Instant Dummy Profile Switcher Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-full border-border/80 bg-card pl-1.5 pr-3 shadow-2xs"
                  aria-label="Switch demo profile"
                >
                  <Avatar className={cn("size-7 border", roleAccent.avatar)}>
                    <AvatarFallback
                      className={cn(
                        "text-[11px] font-semibold",
                        roleAccent.avatar,
                      )}
                    >
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-xs font-semibold md:inline">
                    {ROLE_SHORT_LABEL[user.role]}
                  </span>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-1.5">
                <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.office}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "shrink-0 rounded-full text-[10px]",
                        roleAccent.badge,
                      )}
                    >
                      Active
                    </Badge>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Users className="size-3 text-primary" />
                    Switch demo profile
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    No sign-out
                  </span>
                </div>

                <div className="space-y-0.5 py-0.5">
                  {sortedProfiles.map((profile, idx) => {
                    const isCurrent = profile.id === user.id;
                    const pAccent = getRoleAccent(profile.role);
                    const pPending = pendingCountForUser(profile);
                    return (
                      <DropdownMenuItem
                        key={profile.id}
                        onSelect={() => handleSwitchProfile(profile)}
                        className={cn(
                          "cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2",
                          isCurrent && "bg-surface ring-1 ring-border/80",
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={cn(
                              "grid size-7 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                              pAccent.iconBg,
                              pAccent.iconBorder,
                              pAccent.icon,
                            )}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {ROLE_LABEL[profile.role]}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                              {profile.office}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {pPending > 0 ? (
                            <Badge
                              variant="outline"
                              className="h-5 rounded-full border-sky-200 bg-sky-50 px-1.5 text-[10px] font-semibold tabular-nums text-sky-800"
                              title={`${pPending} task(s) waiting`}
                            >
                              {pPending}
                            </Badge>
                          ) : null}
                          {isCurrent ? (
                            <Check className="size-3.5 text-primary" />
                          ) : null}
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                </div>

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-lg px-2.5 py-1.5"
                >
                  <Link href="/app/profile">Profile & jurisdiction</Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  asChild
                  className="cursor-pointer rounded-lg px-2.5 py-1.5"
                >
                  <Link href="/app/approvals">
                    {user.role === "beat" ? "My submissions" : "Approvals inbox"}
                  </Link>
                </DropdownMenuItem>
                {user.role === "pccf" ? (
                  <DropdownMenuItem
                    asChild
                    className="cursor-pointer rounded-lg px-2.5 py-1.5"
                  >
                    <Link href="/app/admin/master-data">
                      Master data & reset
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer rounded-lg px-2.5 py-1.5 text-destructive focus:text-destructive"
                  onClick={handleSignOut}
                >
                  <LogOut className="mr-2 size-3.5" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main
          id="content"
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
