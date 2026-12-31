"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  ChevronDown,
  ClipboardCheck,
  FileStack,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Trees,
} from "lucide-react";
import { SidebarNavItem } from "@/components/SidebarNavItem";
import { getModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import { getNavAccent } from "@/lib/nav-accent";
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
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/lib/auth";
import { MODULES } from "@/lib/formats";
import { ROLE_LABEL } from "@/lib/hierarchy";
import { NOTICES, pendingFor } from "@/lib/submissions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/app/schemes", label: "Schemes", icon: Trees },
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
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const unread = NOTICES.filter((n) => n.unread).length;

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

  const pendingCount = pendingFor(user).length;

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
        </Link>
      </div>

      {/* Independent Scrollable Navigation */}
      <nav
        aria-label="Workspace navigation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]"
      >
        <div className="space-y-0.5">
          <p className="flex items-center gap-2 px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Workspace
          </p>
          {NAV.map((item) => {
            const active = path === item.href;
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
                label={item.label}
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

        <Separator className="my-4 bg-sidebar-border/80" />

        <div className="space-y-0.5 pb-4">
          <div className="flex items-center justify-between px-3 pb-2">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
              <span className="size-1.5 rounded-full bg-violet-500" />
              Modules
            </p>
            <Link
              href="/app/modules"
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800 transition-colors hover:bg-teal-100",
                path === "/app/modules" && "ring-1 ring-teal-300",
              )}
            >
              All
            </Link>
          </div>
          {MODULES.map((mod) => {
            const href = `/app/modules/${mod.id}`;
            const active = path.startsWith(href);
            const ModIcon = getModuleIcon(mod.id);
            const accent = getModuleAccent(mod.id);
            return (
              <Link
                key={mod.id}
                href={href}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-xl border border-transparent border-l-[3px] px-2.5 py-2 text-sm transition-all duration-150",
                  active
                    ? cn(
                        accent.stripe,
                        accent.soft,
                        "font-medium text-foreground shadow-2xs ring-1 ring-border/80",
                      )
                    : "border-l-transparent text-muted-foreground hover:bg-card/80 hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-lg border shadow-2xs transition-transform duration-150 group-hover:scale-[1.02]",
                    accent.bg,
                    accent.border,
                  )}
                >
                  <ModIcon className={cn("size-4", accent.icon)} />
                </span>
                <span className="min-w-0 flex-1 truncate">{mod.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Pinned Officer Footer */}
      <div className="shrink-0 border-t border-sidebar-border bg-sidebar/95 p-3 backdrop-blur-sm">
        <div className="rounded-xl border border-emerald-200/80 border-l-[3px] border-l-emerald-500 bg-card p-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Avatar className="size-8 border border-emerald-200 bg-emerald-50">
                <AvatarFallback className="bg-emerald-50 text-xs font-semibold text-primary">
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
            className="mt-3 w-full justify-center gap-1.5 rounded-lg text-xs transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
            onClick={() => {
              logout();
              router.push("/login");
            }}
          >
            <LogOut className="size-3.5" />
            Sign out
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
                className="gap-1.5 rounded-full border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800"
              >
                <ShieldCheck className="size-3.5 text-primary" />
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
                <Bell className="size-4" />
                <span className="hidden sm:inline">Notices</span>
                {unread > 0 && (
                  <Badge className="ml-1 h-4 rounded-full px-1.5 text-[10px]">
                    {unread}
                  </Badge>
                )}
              </Link>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 rounded-full pl-1.5 pr-2.5"
                >
                  <Avatar className="size-7 border border-emerald-200">
                    <AvatarFallback className="bg-emerald-50 text-[11px] font-semibold text-primary">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-xs font-medium md:inline">
                    {user.name}
                  </span>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.office}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/app/profile">Profile & jurisdiction</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/app/approvals">Approvals inbox</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => {
                    logout();
                    router.push("/login");
                  }}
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
