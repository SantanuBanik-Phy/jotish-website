"use client";
import { useEffect, useRef, useState } from "react";
import { searchPlaces, type Place } from "@/lib/places";

export default function PlaceSearch({
  value,
  onSelect,
}: {
  value: string;
  onSelect: (p: Place) => void;
}) {
  const [q, setQ] = useState(value);
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  // Follow the parent's value when it changes (e.g. a saved kundali is opened).
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setQ(value);
  }
  const searching = open && q.trim().length >= 2;
  const shown = searching ? results : [];

  useEffect(() => {
    if (!searching) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      const r = await searchPlaces(q, ctrl.signal);
      if (!ctrl.signal.aborted) {
        setResults(r);
        setActive(-1);
        setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, searching]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const choose = (p: Place) => {
    onSelect(p);
    setQ(p.name);
    setOpen(false);
  };

  return (
    <div className="relative" ref={boxRef}>
      <input
        className="field"
        placeholder="শহর/গ্রামের নাম লিখুন (যেমন Kolkata, ঢাকা)"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!open || shown.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(shown.length - 1, a + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          } else if (e.key === "Enter" && active >= 0) {
            e.preventDefault();
            choose(shown[active]);
          }
        }}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls="place-listbox"
      />
      {searching && (loading || shown.length > 0) && (
        <ul id="place-listbox" role="listbox" className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-amber-300 bg-white shadow-lg">
          {loading && shown.length === 0 && (
            <li className="px-3 py-2 text-sm text-gray-500">খোঁজা হচ্ছে…</li>
          )}
          {shown.map((p, i) => (
            <li
              key={`${p.name}-${p.lat}-${p.lon}`}
              role="option"
              aria-selected={i === active}
              className={`cursor-pointer px-3 py-2 text-sm ${i === active ? "bg-amber-100" : "hover:bg-amber-50"}`}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(p);
              }}
            >
              <div className="font-semibold">{p.name}</div>
              <div className="text-xs text-gray-500">
                {p.detail} · {p.lat.toFixed(3)}, {p.lon.toFixed(3)} · {p.timezone}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
