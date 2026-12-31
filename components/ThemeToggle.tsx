"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "h-8 gap-1.5 rounded-full border-border/80 px-3 text-xs font-medium transition-all",
        isDark &&
          "border-emerald-400/40 bg-emerald-500/10 text-emerald-300 shadow-[0_0_16px_-4px_rgba(16,245,160,0.45)] hover:bg-emerald-500/20 hover:text-emerald-200",
        className,
      )}
    >
      {isDark ? (
        <>
          <Sun className="size-3.5 text-amber-300" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="size-3.5 text-primary" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </Button>
  );
}
