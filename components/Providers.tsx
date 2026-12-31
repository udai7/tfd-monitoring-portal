"use client";

import { AuthProvider } from "@/lib/auth";
import { PortalStoreProvider } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <PortalStoreProvider>{children}</PortalStoreProvider>
    </AuthProvider>
  );
}
