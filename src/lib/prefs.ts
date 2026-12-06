// Display preferences kept in the browser.
import { useSyncExternalStore } from "react";
import { notifyStore, snapshotOf, subscribeStore } from "./localStore";

export type ChartStyle = "east" | "north";
const KEY = "jotish.chartStyle.v1";

const snap = snapshotOf<ChartStyle>(KEY, (raw) => (raw === "north" ? "north" : "east"));

export function useChartStyle(): ChartStyle {
  return useSyncExternalStore(subscribeStore, snap, () => "east");
}

export function setChartStyle(s: ChartStyle): void {
  window.localStorage.setItem(KEY, s);
  notifyStore();
}
