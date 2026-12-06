// Tiny localStorage-backed store usable with React's useSyncExternalStore.
const listeners = new Set<() => void>();

export function notifyStore(): void {
  listeners.forEach((l) => l());
}

export function subscribeStore(cb: () => void): () => void {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** Snapshot getter that returns a stable reference while the raw value is unchanged. */
export function snapshotOf<T>(key: string, parse: (raw: string | null) => T): () => T {
  let lastRaw: string | null | undefined;
  let last: T;
  return () => {
    const raw = window.localStorage.getItem(key);
    if (raw !== lastRaw) {
      lastRaw = raw;
      last = parse(raw);
    }
    return last;
  };
}
