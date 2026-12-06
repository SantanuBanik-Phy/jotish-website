"use client";
import Link from "next/link";
import { useState } from "react";
import {
  DEFAULT_BRAND,
  resetBrand,
  saveBrand,
  useBrand,
  type BrandSettings,
} from "@/lib/brand";

const FIELDS: [keyof BrandSettings, string][] = [
  ["orgName", "প্রতিষ্ঠানের নাম"],
  ["astrologer", "জ্যোতিষীর নাম"],
  ["qualification", "উপাধি / যোগ্যতা"],
  ["address", "ঠিকানা"],
  ["phone", "ফোন"],
  ["website", "ওয়েবসাইট"],
];

// Optional light gate. NOTE: this only hides the form in the browser; the
// settings themselves are stored per browser in localStorage.
const PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "";

export default function AdminSettings() {
  const stored = useBrand();
  const [ok, setOk] = useState(!PIN);
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");

  if (!ok) {
    return (
      <main className="mx-auto max-w-sm px-4 py-16">
        <form
          className="card space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === PIN) setOk(true);
            else setMsg("ভুল পিন");
          }}
        >
          <h1 className="card-title">অ্যাডমিন পিন</h1>
          <input className="field" type="password" value={pin} onChange={(e) => setPin(e.target.value)} />
          {msg && <p className="text-sm text-red-700">{msg}</p>}
          <button className="btn-primary">প্রবেশ</button>
        </form>
      </main>
    );
  }

  // Re-mount the form whenever the stored settings change (load / reset).
  return <BrandForm key={JSON.stringify(stored)} initial={stored} msg={msg} setMsg={setMsg} />;
}

function BrandForm({
  initial,
  msg,
  setMsg,
}: {
  initial: BrandSettings;
  msg: string;
  setMsg: (m: string) => void;
}) {
  const [b, setB] = useState<BrandSettings>(initial);
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold text-red-800">পত্রিকার ব্র্যান্ড সেটিংস</h1>
        <Link href="/" className="text-sm text-amber-900 underline">← ফিরে যান</Link>
      </div>
      <form
        className="card space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          saveBrand(b);
          setMsg("সংরক্ষিত হয়েছে ✓");
        }}
      >
        {FIELDS.map(([k, label]) => (
          <label key={k} className="lbl">
            {label}
            <input
              className="field"
              value={b[k]}
              onChange={(e) => setB({ ...b, [k]: e.target.value })}
            />
          </label>
        ))}
        <div className="lbl">
          লোগো (PNG/JPG/SVG, ২০০KB এর কম)
          <div className="mt-1 flex items-center gap-3">
            {b.logoDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.logoDataUrl} alt="লোগো" className="h-14 w-14 rounded border object-contain" />
            ) : null}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 200 * 1024) {
                  setMsg("ছবিটি ২০০KB এর বেশি");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => setB((s) => ({ ...s, logoDataUrl: String(reader.result) }));
                reader.readAsDataURL(file);
              }}
            />
            {b.logoDataUrl && (
              <button type="button" className="text-sm text-red-700 underline" onClick={() => setB({ ...b, logoDataUrl: "" })}>
                সরান
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button className="btn-primary">সংরক্ষণ করুন</button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              resetBrand();
              setB(DEFAULT_BRAND);
              setMsg("ডিফল্টে ফিরে গেছে");
            }}
          >
            ডিফল্ট
          </button>
          {msg && <span className="text-sm text-green-700">{msg}</span>}
        </div>
        <p className="text-xs text-gray-500">
          এই সেটিংস এই ব্রাউজারেই সংরক্ষিত থাকে। সব ডিভাইসে একই ডিফল্ট চাইলে Vercel-এ NEXT_PUBLIC_BRAND_* এনভায়রনমেন্ট ভ্যারিয়েবল দিন (README দেখুন)।
        </p>
      </form>
    </main>
  );
}
