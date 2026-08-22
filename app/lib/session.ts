"use client";

// ===== app/lib/session.ts — sesión de cliente mock =====
// Replica el comportamiento de app.jsx (handleLogin/handleSignOut/handleSaveScore)
// usando localStorage ("av_user", "av_scores"). Sin backend ni validación real.

import { useSyncExternalStore } from "react";

export interface SessionUser {
  name: string;
}

export interface ScoreEntry {
  game: string;
  score: number;
  name: string;
  at: number;
}

const USER_KEY = "av_user";
const SCORES_KEY = "av_scores";

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let cachedRaw: string | null = null;
let cachedUser: SessionUser | null = null;

function getUserSnapshot(): SessionUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedUser = raw ? JSON.parse(raw) : null;
    } catch {
      cachedUser = null;
    }
  }
  return cachedUser;
}

function getUserServerSnapshot(): SessionUser | null {
  return null;
}

export function login(user: SessionUser) {
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  notify();
}

export function signOut() {
  window.localStorage.removeItem(USER_KEY);
  notify();
}

export function getScores(): ScoreEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(SCORES_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveScore(entry: Omit<ScoreEntry, "at">) {
  try {
    const all = getScores();
    all.push({ ...entry, at: Date.now() });
    window.localStorage.setItem(SCORES_KEY, JSON.stringify(all));
    notify();
  } catch {
    // localStorage no disponible: no-op, coherente con el comportamiento mock del template
  }
}

export function useSession() {
  const user = useSyncExternalStore(subscribe, getUserSnapshot, getUserServerSnapshot);
  return { user, login, signOut, saveScore, getScores };
}
