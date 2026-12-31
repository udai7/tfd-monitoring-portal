"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { DEMO_USERS } from "./hierarchy";
import type { Role, User } from "./types";

const KEY = "tfd-session";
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

function getSnapshot() {
  return localStorage.getItem(KEY);
}

function getServerSnapshot() {
  return null;
}

function subscribeReady() {
  return () => {};
}

function getReadySnapshot() {
  return true;
}

function getReadyServerSnapshot() {
  return false;
}

function userFromRole(role: string | null): User | null {
  if (!role) return null;
  return DEMO_USERS.find((u) => u.role === role) ?? null;
}

interface AuthState {
  user: User | null;
  ready: boolean;
  login: (role: Role) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const role = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(subscribeReady, getReadySnapshot, getReadyServerSnapshot);
  const user = userFromRole(role);

  const login = useCallback((next: Role) => {
    localStorage.setItem(KEY, next);
    emit();
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    emit();
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, logout }),
    [user, ready, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
