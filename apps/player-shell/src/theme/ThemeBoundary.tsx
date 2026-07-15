"use client";

/**
 * This is the ONLY module in the shell allowed to import a theme package's
 * raw token CSS. Every other file must go through TenantContext + this
 * boundary — enforced by the `no-restricted-imports` rule in eslint.config.mjs.
 *
 * Token files are scoped under `[data-brand="..."]`, so importing them
 * unconditionally is safe: nothing applies until this component sets the
 * matching `data-brand` attribute. Adding a new tenant theme means adding
 * one import line here, nothing else in the app changes.
 */
import "theme-tenant-alpha/tokens.css";

import type { ReactNode } from "react";
import { useTenant } from "@/tenant/TenantContext";

export function ThemeBoundary({ children }: { children: ReactNode }) {
  const { brandId } = useTenant();

  return (
    <div data-brand={brandId} className="themeBoundary">
      {children}
    </div>
  );
}
