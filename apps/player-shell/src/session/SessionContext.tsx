"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { Session } from "@/api/types";

const STORAGE_KEY = "player-shell.session";

interface SessionContextValue {
  session: Session | null;
  setSession: (session: Session) => void;
  clearSession: () => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);
let cachedSession: Session | null = null;
let hasCached = false;
const listeners = new Set<() => void>();

const readStoredSession = (): Session | null => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

const getSnapshot = (): Session | null => {
  if (!hasCached) {
    cachedSession = readStoredSession();
    hasCached = true;
  }
  return cachedSession;
}

const getServerSnapshot = (): Session | null => {
  return null;
}

const subscribe = (listener: () => void): () => void => {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const writeSession = (next: Session | null)=> {
  cachedSession = next;
  hasCached = true;
  if (next) {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } else {
    window.sessionStorage.removeItem(STORAGE_KEY);
  }
  listeners.forEach((listener) => listener());
}

export const SessionProvider = ({ children }: { children: ReactNode })=> {
  const session = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setSession = useCallback((next: Session) => writeSession(next), []);
  const clearSession = useCallback(() => writeSession(null), []);

  const value = useMemo<SessionContextValue>(
    () => ({ session, setSession, clearSession }),
    [session, setSession, clearSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = (): SessionContextValue => {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return ctx;
}
