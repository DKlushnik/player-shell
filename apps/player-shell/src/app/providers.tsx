"use client";

import type { ReactNode } from "react";
import { Suspense } from "react";
import { TenantProvider } from "@/tenant/TenantContext";
import { ThemeBoundary } from "@/theme/ThemeBoundary";
import { SessionProvider } from "@/session/SessionContext";
import { QueryProvider } from "@/query/QueryProvider";
import { I18nProvider } from "@/i18n/I18nProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <QueryProvider>
        <TenantProvider>
          <I18nProvider>
            <SessionProvider>
              <ThemeBoundary>{children}</ThemeBoundary>
            </SessionProvider>
          </I18nProvider>
        </TenantProvider>
      </QueryProvider>
    </Suspense>
  );
}
