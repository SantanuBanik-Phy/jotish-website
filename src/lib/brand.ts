import { useSyncExternalStore } from "react";
import { notifyStore, snapshotOf, subscribeStore } from "./localStore";

// Astrologer / brand details shown on the patra. Defaults come from env
// (NEXT_PUBLIC_BRAND_*) and can be overridden per browser on /admin.
export interface BrandSettings {
  orgName: string;
  astrologer: string;
  qualification: string;
  address: string;
  phone: string;
  website: string;
  logoDataUrl: string; // optional uploaded logo (data URL)
}

export const DEFAULT_BRAND: BrandSettings = {
  orgName: process.env.NEXT_PUBLIC_BRAND_NAME || "আপনার জ্যোতিষালয়",
  astrologer: process.env.NEXT_PUBLIC_BRAND_ASTROLOGER || "জ্যোতিষী: আপনার নাম",
  qualification:
    process.env.NEXT_PUBLIC_BRAND_QUALIFICATION || "জ্যোতিষ শাস্ত্রী",
  address: process.env.NEXT_PUBLIC_BRAND_ADDRESS || "ঠিকানা লিখুন",
  phone: process.env.NEXT_PUBLIC_BRAND_PHONE || "+৯১ ০০০০০ ০০০০০",
  website: process.env.NEXT_PUBLIC_BRAND_WEBSITE || "www.example.com",
  logoDataUrl: "",
};

const KEY = "jotish.brand.v1";

function parseBrand(raw: string | null): BrandSettings {
  if (!raw) return DEFAULT_BRAND;
  try {
    return { ...DEFAULT_BRAND, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRAND;
  }
}

export const brandSnapshot = snapshotOf(KEY, parseBrand);
export const brandServerSnapshot = () => DEFAULT_BRAND;

/** Current brand settings (browser-local override or defaults). */
export function useBrand(): BrandSettings {
  return useSyncExternalStore(subscribeStore, brandSnapshot, brandServerSnapshot);
}

export function saveBrand(b: BrandSettings): void {
  window.localStorage.setItem(KEY, JSON.stringify(b));
  notifyStore();
}

export function resetBrand(): void {
  window.localStorage.removeItem(KEY);
  notifyStore();
}
