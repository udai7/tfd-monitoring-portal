"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

export type Theme = "light" | "dark";

const KEY = "tfd-theme";
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): Theme {
  const saved = localStorage.getItem(KEY);
  return saved === "dark" ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

function isProtectedAppRoute(pathname: string | null) {
  return Boolean(pathname && (pathname === "/app" || pathname.startsWith("/app/")));
}

interface ThemeContextValue {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const savedTheme = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const allowDark = isProtectedAppRoute(pathname);
  const effectiveTheme: Theme = allowDark ? savedTheme : "light";

  useEffect(() => {
    const root = document.documentElement;
    if (allowDark && savedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [allowDark, savedTheme]);

  const setTheme = useCallback((next: Theme) => {
    localStorage.setItem(KEY, next);
    emit();
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = getSnapshot() === "dark" ? "light" : "dark";
    localStorage.setItem(KEY, next);
    emit();
  }, []);

  const value = useMemo(
    () => ({ theme: effectiveTheme, setTheme, toggleTheme }),
    [effectiveTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
