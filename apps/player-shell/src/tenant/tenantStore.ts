import { FALLBACK_TENANT, type TenantState } from "./resolveTenant";

const STORAGE_KEY = "player-shell.tenant";

let cached: TenantState = FALLBACK_TENANT;
let hasCached = false;
const listeners = new Set<() => void>();

function readStoredTenant(): TenantState {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TenantState) : FALLBACK_TENANT;
  } catch {
    return FALLBACK_TENANT;
  }
}

export function getTenantSnapshot(): TenantState {
  if (!hasCached) {
    cached = readStoredTenant();
    hasCached = true;
  }
  return cached;
}

export function getTenantServerSnapshot(): TenantState {
  return FALLBACK_TENANT;
}

export function subscribeTenant(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function writeTenant(next: TenantState): void {
  cached = next;
  hasCached = true;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}
