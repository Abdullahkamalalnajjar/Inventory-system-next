"use client";

import { useSyncExternalStore } from "react";

export interface SessionUser {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface Session {
  token: string;
  expiresAt: string;
  user: SessionUser;
}

const KEY = "auth";
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSession: Session | null = null;

function read(): Session | null {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedSession = raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      cachedSession = null;
    }
  }
  if (cachedSession && new Date(cachedSession.expiresAt).getTime() <= Date.now()) return null;
  return cachedSession;
}

const notify = () => listeners.forEach((cb) => cb());

export function getSession(): Session | null {
  return typeof window === "undefined" ? null : read();
}

export function setSession(session: Session) {
  localStorage.setItem(KEY, JSON.stringify(session));
  notify();
}

export function clearSession() {
  localStorage.removeItem(KEY);
  notify();
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};

/** `undefined` while not yet known (server render / first paint), `null` when signed out. */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
