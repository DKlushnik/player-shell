"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { resolveTenant, type TenantState } from "./resolveTenant";
import { getTenantServerSnapshot, getTenantSnapshot, subscribeTenant, writeTenant } from "./tenantStore";

export interface TenantContextValue extends TenantState {
  setTenant: (next: Partial<TenantState>) => void;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();
  const hasExplicitBrand = searchParams.has("brand");
  const queryTenant = useMemo(() => resolveTenant(searchParams), [searchParams]);

  useEffect(() => {
    if (hasExplicitBrand) {
      writeTenant(queryTenant);
    }
  }, [hasExplicitBrand, queryTenant]);

  const stored = useSyncExternalStore(subscribeTenant, getTenantSnapshot, getTenantServerSnapshot);
  const active = hasExplicitBrand ? queryTenant : stored;

  const value = useMemo<TenantContextValue>(
    () => ({
      ...active,
      setTenant: (next) => writeTenant({ ...active, ...next }),
    }),
    [active],
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return ctx;
}

export { FALLBACK_TENANT } from "./resolveTenant";
export type { TenantState };
