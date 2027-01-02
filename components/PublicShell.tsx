"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { LinkSpinner } from "@/components/LinkSpinner";
import { StateEmblem, TripuraLogo } from "@/components/public/gov-icons";
import { SiteFooter } from "@/components/public/SiteFooter";
import { GovContainer, TricolorStrip } from "@/components/public/gov-ui";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--gov-page)] text-foreground">
      <header className="sticky top-0 z-50 shadow-sm supports-[backdrop-filter]:shadow-md">
        <TricolorStrip />
        <div className="bg-[var(--gov-navy-950)] text-[12px] text-blue-100">
          <GovContainer className="flex h-9 items-center justify-between gap-4">
            <p className="flex min-w-0 items-center gap-2 truncate">
              <StateEmblem size={22} light />
              <span className="truncate font-semibold text-white">
                Official website · Forest Department, Tripura
              </span>
            </p>
            <a
              href="#content"
              className="shrink-0 transition-colors hover:text-white"
            >
              Skip to content
            </a>
          </GovContainer>
        </div>

        <div className="border-b border-[var(--gov-line)] bg-white/95 backdrop-blur-md">
          <GovContainer className="flex h-[92px] items-center justify-between gap-4">
            <Link
              href="/"
              className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4"
            >
              <TripuraLogo size={72} priority />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 sm:text-xs">
                  Government of Tripura
                </p>
                <p className="display truncate text-xl font-bold tracking-tight text-[var(--gov-navy)] sm:text-[1.75rem]">
                  TFD Monitor
                </p>
                <p className="hidden truncate text-[12px] font-medium text-slate-600 sm:block">
                  Integrated Digital Monitoring Portal
                </p>
              </div>
            </Link>

            <Link
              href="/login"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-[var(--gov-navy)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--gov-navy-700)] sm:px-5"
            >
              <LinkSpinner
                className="text-white"
                fallback={<LogIn className="h-4 w-4 shrink-0" />}
              />
              Login
            </Link>
          </GovContainer>
        </div>
      </header>

      <div id="content" className="flex-1">
        {children}
      </div>

      <SiteFooter />
    </div>
  );
}