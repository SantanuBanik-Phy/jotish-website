"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useBrand } from "@/lib/brand";
import { OmSun } from "./Emblems";

const NAV = [
  { href: "/", label: "জন্মপত্রিকা" },
  { href: "/milan", label: "বিবাহ মিলন" },
  { href: "/admin", label: "সেটিংস" },
];

export default function SiteHeader() {
  const path = usePathname();
  const brand = useBrand();
  return (
    <header className="no-print sticky top-0 z-30 border-b border-amber-300/70 bg-gradient-to-r from-red-900 via-red-800 to-amber-700 text-amber-50 shadow">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          {brand.logoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoDataUrl} alt="" className="h-10 w-10 rounded-full bg-white object-contain" />
          ) : (
            <OmSun size={40} />
          )}
          <div className="leading-tight">
            <div className="font-serif text-lg font-extrabold sm:text-xl">{brand.orgName}</div>
            <div className="hidden text-[11px] text-amber-100 sm:block">বৈদিক জ্যোতিষ · নির্ভুল কোষ্ঠী · বিবাহ মিলন</div>
          </div>
        </Link>
        <nav className="flex gap-1 text-sm sm:gap-2">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-full px-3 py-1.5 font-semibold transition ${path === n.href ? "bg-amber-100 text-red-900" : "hover:bg-white/15"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
