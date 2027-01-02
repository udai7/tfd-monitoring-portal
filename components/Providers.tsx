"use client";

import { AuthProvider } from "@/lib/auth";
import { PortalStoreProvider } from "@/lib/store";
import { ToastProvider } from "@/lib/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <PortalStoreProvider>{children}</PortalStoreProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
