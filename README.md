# শান্তনু জ্যোতিষ — Bengali Vedic astrology web app

নাম, জন্ম তারিখ, সময় ও জন্মস্থান দিলে নির্ভুল বৈদিক জন্মকুণ্ডলী গণনা করে
দুই পাতার (A4 landscape) প্রিন্টযোগ্য বাংলা জন্মপত্রিকা তৈরি করে।

## Features

- **Bangla form**: নাম, পিতা/মাতার নাম, লিঙ্গ, জন্ম তারিখ, সময় (ঘণ্টা:মিনিট AM/PM),
  জন্মস্থান autocomplete (Open-Meteo geocoding → lat/long/timezone auto-filled,
  with a built-in list of Bengal/Bangladesh cities as an offline fallback).
  Lat/long, IANA timezone and a manual UTC offset can all be overridden.
- **Calculation** (`src/lib/astro`, server route `POST /api/kundali`):
  - Swiss Ephemeris (`sweph`, with `ephe/sepl_18.se1` + `semo_18.se1`, 1800–2399),
    sidereal zodiac, **Lahiri** ayanamsa, **true node** Rahu, Ketu = Rahu + 180°.
  - Local → UT via the IANA tz database (Luxon), so historical offsets such as
    1942–45 war time (+6:30) or Bangladesh 2009 DST are handled.
  - Lagna and 9 grahas: rashi, অংশ-কলা-বিকলা, nakshatra + pada, nakshatra lord,
    বক্রী, অস্ত, dignity (উচ্চ/নীচ/মূলত্রিকোণ/স্বক্ষেত্র/মিত্র/সম/শত্রু).
  - Panchang at birth: তিথি, পক্ষ, নক্ষত্র, যোগ, করণ, বার (sunrise-to-sunrise),
    sunrise/sunset, দিনমান/রাত্রিমান, ইষ্টকাল in দণ্ড-পল.
  - Bengali date (West Bengal solar calendar, sankranti rule), বঙ্গাব্দ, শকাব্দ.
  - Moon based: রাশি, রাশ্যধিপতি, গণ, বর্ণ, যোনি, নাড়ী, বশ্য.
  - Vimshottari (120 y) and Ashtottari (108 y) mahadasha tables with balance at birth
    (dasha year = 365.25 days, see `DASHA_YEAR_DAYS`).
  - D1 rashi chakra and D9 navamsha (North-Indian diamond charts).
- **Interactive reading** (tabs): Bengali/East-Indian or North-Indian chart (toggle,
  hover/tap for details), graha table, current মহাদশা/অন্তর্দশা/প্রত্যন্তর, full
  antardasha tables, লগ্ন ও রাশি ফল, each graha's bhava result, nine life areas
  (ভাগ্য, কর্ম, বিবাহ, ধন, বিদ্যা …) scored from lord placement, dignity, occupants and aspects.
- **দোষ**: মাঙ্গলিক (lagna & moon, with cancellations), কালসর্প, শনির সাড়েসাতি /
  কণ্টক / অষ্টম শনি (live transit), গ্রহণ, গুরু চণ্ডাল, পিতৃ, কেমদ্রুম — with remedies.
- **যোগ**: গজকেশরী, বুধাদিত্য, পঞ্চ মহাপুরুষ, চন্দ্র-মঙ্গল, রাজযোগ, যোগকারক, ধনযোগ,
  বিপরীত রাজযোগ, নীচভঙ্গ, সুনফা/অনফা/দুরুধরা, অমলা, অধি.
- **বিবাহ মিলন** (`/milan`): Ashtakoota 36-guna matching with nadi/bhakoot exceptions
  and manglik comparison.
- **Patra**: decorative red/gold border, শ্রীশ্রী গণেশায় নমঃ, Om-sun and lotus emblems
  (original SVG), traditional shlokas, auto-filled jataka paragraph, জন্ম কুণ্ডলী,
  জন্ম বিবরণ, জ্যোতিষ তথ্য, brand box; page 2 with গ্রহস্ফুট table, panchang,
  both dasha tables (current period highlighted), navamsha chart.
- **প্রিন্ট করুন** (print CSS, `@page A4 landscape`, exact colours) and
  **PDF ডাউনলোড** (html-to-image + jsPDF).
- Every generated kundali is saved in the browser (localStorage) and can be re-opened.
- `/admin`: astrologer/organisation name, qualification, address, phone, website, logo.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest: 139 unit, cross-check and reference tests
npm run build
```

## Accuracy checks (`tests/kundali.test.ts`)

- Every planet's tropical longitude from Swiss Ephemeris is compared with an
  independent ephemeris (astronomy-engine) for 5 births (1869, 1943, 1947, 1985, 2023):
  agreement is well under 1 arc-minute (typically < 1 arc-second).
- Lagna is compared with an independently computed ascendant (sidereal time + obliquity).
- Known charts: 15 Aug 1947 00:00 Delhi (Taurus lagna, 5 planets in Cancer, Moon in Pushya),
  2 Oct 1869 Porbandar (Libra lagna, Moon in Ashlesha).
- A real printed patra (25 Dec 2023, 21:35, Satkhira): lagna, rashi, nakshatra, tithi,
  yoga, karana, বার, ৯ পৌষ ১৪৩০, শকাব্দ ১৯৪৫, গণ/বর্ণ/যোনি/নাড়ী, ইষ্টকাল ৩৭ দণ্ড ১৫ পল all match.
- পয়লা বৈশাখ 2023/2024/2025 fall on the West Bengal dates.
- Drik Panchang (Kolkata, 25 Dec 2023): sunrise/sunset, dinamana, and the end times of
  Rohini, Garaja karana, Chaturdashi and Shubha yoga all match within 2 minutes.
- Prokerala Guna Milan (two Ujjain births): all eight koota scores and the 20.5/36 total match.

## Configuration (environment variables)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_BRAND_NAME`, `NEXT_PUBLIC_BRAND_ASTROLOGER`, `NEXT_PUBLIC_BRAND_QUALIFICATION`, `NEXT_PUBLIC_BRAND_ADDRESS`, `NEXT_PUBLIC_BRAND_PHONE`, `NEXT_PUBLIC_BRAND_WEBSITE` | Default brand shown on every patra (the `/admin` page overrides per browser) |
| `NEXT_PUBLIC_ADMIN_PIN` | Optional PIN for the `/admin` page (client-side gate only) |
| `NEXT_PUBLIC_SOURCE_URL` | Link to this source code, shown in the footer (needed for AGPL) |

## Deploy (Vercel)

Import the repo in Vercel; no extra settings are needed. `next.config.ts` marks
`sweph` as a server external package and bundles `ephe/` with `/api/kundali`.

## License

The Swiss Ephemeris is dual-licensed (AGPL-3.0 or a paid Swiss Ephemeris
Professional License from Astrodienst). This project uses it under **AGPL-3.0**,
so the app is AGPL-3.0 too: if you run it publicly, you must offer users the
source code (set `NEXT_PUBLIC_SOURCE_URL` to a public copy of the repo) or buy
the professional license. See `LICENSE` and `ephe/LICENSE-swisseph.txt`.
