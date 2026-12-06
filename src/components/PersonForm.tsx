"use client";
import { useState } from "react";
import type { BirthInput, Gender } from "@/lib/astro/types";
import PlaceSearch from "./PlaceSearch";

export interface PersonDraft {
  name: string;
  date: string;
  hour: string;
  minute: string;
  ampm: "AM" | "PM";
  placeName: string;
  lat: string;
  lon: string;
  timezone: string;
}

export const EMPTY_PERSON: PersonDraft = {
  name: "",
  date: "",
  hour: "",
  minute: "",
  ampm: "AM",
  placeName: "",
  lat: "",
  lon: "",
  timezone: "",
};

export function draftToInput(d: PersonDraft, gender: Gender): BirthInput | string {
  const h = Number(d.hour);
  const m = Number(d.minute);
  if (!d.name.trim()) return "নাম দিন";
  if (!d.date) return "জন্ম তারিখ দিন";
  if (!Number.isInteger(h) || h < 1 || h > 12 || !Number.isInteger(m) || m < 0 || m > 59)
    return "সঠিক জন্ম সময় দিন";
  if (!d.lat || !d.lon || !d.timezone) return "জন্মস্থান তালিকা থেকে বেছে নিন";
  const h24 = (h % 12) + (d.ampm === "PM" ? 12 : 0);
  return {
    name: d.name,
    gender,
    date: d.date,
    time: `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    place: { name: d.placeName, lat: Number(d.lat), lon: Number(d.lon), timezone: d.timezone },
  };
}

export default function PersonForm({
  title,
  value,
  onChange,
}: {
  title: string;
  value: PersonDraft;
  onChange: (d: PersonDraft) => void;
}) {
  const set = <K extends keyof PersonDraft>(k: K, v: PersonDraft[K]) => onChange({ ...value, [k]: v });
  const [id] = useState(() => title.replace(/\s/g, ""));
  return (
    <div className="card space-y-3">
      <h2 className="card-title">{title}</h2>
      <label className="lbl">
        নাম
        <input className="field" value={value.name} onChange={(e) => set("name", e.target.value)} />
      </label>
      <label className="lbl">
        জন্ম তারিখ
        <input type="date" className="field" value={value.date} onChange={(e) => set("date", e.target.value)} />
      </label>
      <div className="lbl">
        জন্ম সময়
        <div className="mt-1 flex gap-2">
          <input className="field w-20" inputMode="numeric" placeholder="ঘণ্টা" aria-label={`${id}-ঘণ্টা`} value={value.hour} onChange={(e) => set("hour", e.target.value.replace(/\D/g, "").slice(0, 2))} />
          <input className="field w-20" inputMode="numeric" placeholder="মিনিট" aria-label={`${id}-মিনিট`} value={value.minute} onChange={(e) => set("minute", e.target.value.replace(/\D/g, "").slice(0, 2))} />
          <select className="field w-24" aria-label={`${id}-ampm`} value={value.ampm} onChange={(e) => set("ampm", e.target.value as "AM" | "PM")}>
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>
        </div>
      </div>
      <div className="lbl">
        জন্মস্থান
        <PlaceSearch
          value={value.placeName}
          onSelect={(p) =>
            onChange({ ...value, placeName: p.name, lat: String(p.lat), lon: String(p.lon), timezone: p.timezone })
          }
        />
        {value.lat && (
          <p className="mt-1 text-xs font-normal text-gray-500">
            {Number(value.lat).toFixed(3)}, {Number(value.lon).toFixed(3)} · {value.timezone}
          </p>
        )}
      </div>
    </div>
  );
}
