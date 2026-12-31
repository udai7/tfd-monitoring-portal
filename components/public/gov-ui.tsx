import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GovContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1600px] px-5 sm:px-8 xl:px-10",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function TricolorStrip() {
  return (
    <div className="grid h-1 grid-cols-3" aria-hidden="true">
      <span className="bg-[var(--gov-saffron)]" />
      <span className="bg-white" />
      <span className="bg-[var(--gov-green)]" />
    </div>
  );
}