// Saved kundalis, kept in the browser's localStorage.
import { useSyncExternalStore } from "react";
import type { KundaliResult } from "./astro/types";
import { notifyStore, snapshotOf, subscribeStore } from "./localStore";

export interface SavedKundali {
  id: string;
  savedAt: string;
  result: KundaliResult;
}

const KEY = "jotish.saved.v1";

function parseSaved(raw: string | null): SavedKundali[] {
  try {
    const arr = raw ? (JSON.parse(raw) as SavedKundali[]) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

const EMPTY: SavedKundali[] = [];
const savedSnapshot = snapshotOf(KEY, parseSaved);

export function listSaved(): SavedKundali[] {
  if (typeof window === "undefined") return EMPTY;
  return parseSaved(window.localStorage.getItem(KEY));
}

/** Saved kundalis, newest first; re-renders when the list changes. */
export function useSaved(): SavedKundali[] {
  return useSyncExternalStore(subscribeStore, savedSnapshot, () => EMPTY);
}

export function saveKundali(result: KundaliResult): SavedKundali {
  const all = listSaved();
  const i = result.input;
  const id = `${i.name}|${i.date}|${i.time}|${i.place.lat.toFixed(3)},${i.place.lon.toFixed(3)}`;
  const entry: SavedKundali = { id, savedAt: new Date().toISOString(), result };
  const next = [entry, ...all.filter((s) => s.id !== id)].slice(0, 200);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  notifyStore();
  return entry;
}

export function deleteSaved(id: string): void {
  const next = listSaved().filter((s) => s.id !== id);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  notifyStore();
}
