"use client";
import type { ChartStyle } from "@/lib/prefs";
import EastChart from "./EastChart";
import NorthChart, { type ChartItem } from "./NorthChart";

export default function KundaliChart({
  style,
  lagnaSign,
  items,
  centerText,
}: {
  style: ChartStyle;
  lagnaSign: number;
  items: ChartItem[];
  centerText?: string[];
}) {
  return style === "north" ? (
    <NorthChart lagnaSign={lagnaSign} items={items} />
  ) : (
    <EastChart lagnaSign={lagnaSign} items={items} centerText={centerText} />
  );
}
