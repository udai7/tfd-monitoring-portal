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

function userFromSession(token: string | null): User | null {
  if (!token) return null;
  return (
    DEMO_USERS.find((u) => u.id === token) ??
    DEMO_USERS.find((u) => u.role === token) ??
    null
  );
}

interface AuthState {
  user: User | null;
  sessionKey: string | null;
  ready: boolean;
  login: (roleOrUserId: Role | string) => void;
  switchUser: (roleOrUserId: Role | string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const sessionKey = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const ready = useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getReadyServerSnapshot,
  );
  const user = userFromSession(sessionKey);

  const login = useCallback((next: Role | string) => {
    localStorage.setItem(KEY, next);
    emit();
  }, []);

  const switchUser = useCallback((next: Role | string) => {
    localStorage.setItem(KEY, next);
    emit();
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    emit();
  }, []);

  const value = useMemo(
    () => ({ user, sessionKey, ready, login, switchUser, logout }),
    [user, sessionKey, ready, login, switchUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
