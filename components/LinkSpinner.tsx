"use client";

import { useLinkStatus } from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Inline spinner rendered inside a Next.js `<Link>`.
 * Uses `useLinkStatus` so slow route transitions show instant feedback
 * without shifting layout.
 */
export function LinkSpinner({
  className,
  fallback,
}: {
  className?: string;
  fallback?: React.ReactNode;
}) {
  const { pending } = useLinkStatus();
  if (pending) {
    return (
      <Loader2
        aria-label="Loading"
        className={cn("size-3.5 shrink-0 animate-spin", className)}
      />
    );
  }
  return fallback ?? null;
}
