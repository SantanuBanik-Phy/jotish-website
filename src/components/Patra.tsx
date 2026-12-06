// The printable two-page শুভ জন্মপত্রিকা (A4 landscape).
import { forwardRef } from "react";
import {
  NAKSHATRA_BN,
  PLANET_BN,
  RASHI_BN,
  VAAR_BN,
} from "@/lib/astro/constants";
import { formatDmsBn, formatDateBn } from "@/lib/astro/bn";
import type { KundaliResult } from "@/lib/astro/types";
import type { BrandSettings } from "@/lib/brand";
import {
  bengaliDateText,
  birthDateParts,
  clockText,
  dashaDate,
  dmsInSign,
  formatDandaPalaBn,
  formatYmdBn,
  genderWord,
  isCurrentPeriod,
  jatakaParagraph,
  latLonText,
  nakshatraPadaText,
  offsetText,
  planetName,
  planetStatus,
  toBn,
} from "@/lib/patra/format";
import { formatTimeBn } from "@/lib/astro/bn";
import { itemsFromRows } from "./NorthChart";
import KundaliChart from "./KundaliChart";
import type { ChartStyle } from "@/lib/prefs";
import { Lotus, OmSun } from "./Emblems";

function BrandBox({ brand }: { brand: BrandSettings }) {
  return (
    <div className="patra-box brand-box">
      {brand.logoDataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoDataUrl} alt="" className="brand-logo" />
      ) : null}
      <div className="brand-name">{brand.orgName}</div>
      <div className="brand-line strong">{brand.astrologer}</div>
      <div className="brand-line">{brand.qualification}</div>
      <div className="brand-line">{brand.address}</div>
      <div className="brand-line">☎ {brand.phone}</div>
      <div className="brand-line">🌐 {brand.website}</div>
    </div>
  );
}

function Ribbon({ children }: { children: React.ReactNode }) {
  return <div className="ribbon">{children}</div>;
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <tr>
      <th>{k}</th>
      <td>{v}</td>
    </tr>
  );
}

function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <section className="patra-page">
      <div className="frame-outer">
        <div className="frame-inner">{children}</div>
      </div>
    </section>
  );
}

const Patra = forwardRef<
  HTMLDivElement,
  { r: KundaliResult; brand: BrandSettings; chartStyle: ChartStyle }
>(
  function Patra({ r, brand, chartStyle }, ref) {
    const { y, mo, d, h, mi } = birthDateParts(r);
    const i = r.input;
    const p = r.panchang;
    const d1 = itemsFromRows(r.lagna, r.planets, { withDegrees: true });
    const d9 = itemsFromRows(r.lagna, r.planets, { navamsha: true });
    const para = jatakaParagraph(r);
    const birthDateBn = formatDateBn({ year: y, month: mo, day: d });
    const today = new Date();
    const preparedOn = formatDateBn({
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate(),
    });
    const rows = [r.lagna, ...r.planets];

    return (
      <div ref={ref} className="patra-root">
        {/* ---------- Page 1 ---------- */}
        <PageFrame>
          <header className="p1-header">
            <div className="emblem">
              <OmSun size={86} />
            </div>
            <div className="p1-title">
              <div className="ganesh">॥ শ্রীশ্রী গণেশায় নমঃ ॥</div>
              <h1>শুভ জন্মপত্রিকা (ঠিকুজি)</h1>
              <div className="byline">
                প্রস্তুতকারক: {brand.astrologer} · {brand.orgName}
              </div>
            </div>
            <div className="emblem">
              <Lotus size={86} />
            </div>
          </header>

          <Ribbon>{i.gender === "female" ? "জাতিকার তথ্য" : "জাতকের তথ্য"}</Ribbon>

          <div className="shloka">
            ◆ জননী জন্মসৌখ্যানাং বর্ধনী কুলসম্পদাম্। পদবী পূর্বপুণ্যানাং লিখ্যতে জন্মপত্রিকা ॥ ◆
            <br />◆ আদিত্যাদি গ্রহাঃ সর্বে সনক্ষত্রাঃ সরাশয়ঃ। দীর্ঘমায়ুঃ প্রকুর্বন্তু যস্যৈষা জন্মপত্রিকা ॥ ◆
          </div>

          <p className="jataka">
            {para.map((s, k) =>
              s.b ? (
                <b key={k}>{s.t}</b>
              ) : (
                <span key={k}>{s.t}</span>
              ),
            )}
          </p>

          <Ribbon>শ্রীশ্রীনবগ্রহপ্রসাদাৎ চিরং জীবতু</Ribbon>

          <div className="p1-grid">
            <div className="patra-box">
              <div className="box-title">জন্ম কুণ্ডলী (রাশিচক্র)</div>
              <div className="chart-wrap">
                <KundaliChart style={chartStyle} lagnaSign={d1.lagnaSign} items={d1.items} centerText={["রাশিচক্র", `লগ্ন: ${RASHI_BN[r.lagna.rashi]}`]} />
              </div>
            </div>
            <div className="patra-box">
              <div className="box-title">জন্ম বিবরণ</div>
              <table className="kv">
                <tbody>
                  <Row k="নাম" v={i.name} />
                  <Row k="পিতা" v={i.fatherName || "—"} />
                  <Row k="মাতা" v={i.motherName || "—"} />
                  <Row k="লিঙ্গ" v={i.gender === "female" ? "স্ত্রী (কন্যা)" : "পুরুষ (পুত্র)"} />
                  <Row k="জন্মস্থান" v={i.place.name} />
                  <Row k="অক্ষ/দ্রাঘিমা" v={latLonText(i.place.lat, i.place.lon)} />
                  <Row k="সময় অঞ্চল" v={toBn(offsetText(r.meta.utcOffsetMinutes))} />
                </tbody>
              </table>
            </div>
            <div className="patra-box">
              <div className="box-title">জ্যোতিষ তথ্য</div>
              <table className="kv">
                <tbody>
                  <Row k="জন্ম তারিখ" v={birthDateBn} />
                  <Row k="জন্ম সময়" v={formatTimeBn(h, mi)} />
                  <Row k="বার" v={VAAR_BN[p.weekday]} />
                  <Row k="বাংলা তারিখ" v={bengaliDateText(r)} />
                  <Row k="শকাব্দ" v={toBn(r.bengaliDate.shaka)} />
                  <Row k="তিথি" v={`${p.tithi.paksha} ${p.tithi.name}`} />
                  <Row k="নক্ষত্র" v={`${NAKSHATRA_BN[p.nakshatra.index]} (${toBn(p.nakshatra.pada)} পদ)`} />
                  <Row k="রাশি" v={`${RASHI_BN[r.moon.rashi]} (${PLANET_BN[r.moon.rashiLord]})`} />
                  <Row k="লগ্ন" v={`${RASHI_BN[r.lagna.rashi]} ${formatDmsBn(r.lagna.degInSign)}`} />
                </tbody>
              </table>
            </div>
            <BrandBox brand={brand} />
          </div>

          <footer className="p-footer">
            অয়নাংশ: লাহিড়ী ({formatDmsBn(r.meta.ayanamsa)}) · প্রস্তুতের তারিখ: {preparedOn}
          </footer>
        </PageFrame>

        {/* ---------- Page 2 ---------- */}
        <PageFrame>
          <div className="p2-head">
            <h2>গ্রহস্ফুট, দশা ও পঞ্চাঙ্গ</h2>
            <div className="sub">
              {i.name} · {birthDateBn} · {formatTimeBn(h, mi)} · {i.place.name}
            </div>
          </div>

          <div className="p2-grid">
            <div className="p2-col">
              <table className="grid-table">
                <thead>
                  <tr>
                    <th>গ্রহ</th>
                    <th>রাশি</th>
                    <th>অংশ</th>
                    <th>নক্ষত্র (পদ)</th>
                    <th>নক্ষত্রপতি</th>
                    <th>অবস্থা</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className="strong">
                        {planetName(row)}
                        {row.retrograde && row.id !== "rahu" && row.id !== "ketu" ? " (ব)" : ""}
                      </td>
                      <td>{RASHI_BN[row.rashi]}</td>
                      <td className="mono">{dmsInSign(row)}</td>
                      <td>{nakshatraPadaText(row)}</td>
                      <td>{PLANET_BN[row.nakshatraLord]}</td>
                      <td>{row.id === "lagna" ? "—" : planetStatus(row)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="patra-box panchang-box">
                <div className="box-title">পঞ্চাঙ্গ (জন্মকালীন)</div>
                <div className="pan-grid">
                  <div><b>বার:</b> {VAAR_BN[p.weekday]}</div>
                  <div><b>তিথি:</b> {p.tithi.paksha} {p.tithi.name}</div>
                  <div><b>নক্ষত্র:</b> {NAKSHATRA_BN[p.nakshatra.index]}</div>
                  <div><b>যোগ:</b> {p.yoga.name}</div>
                  <div><b>করণ:</b> {p.karana.name}</div>
                  <div><b>পক্ষ:</b> {p.tithi.paksha}পক্ষ</div>
                  <div><b>সূর্যোদয়:</b> {clockText(p.sunrise)}</div>
                  <div><b>সূর্যাস্ত:</b> {clockText(p.sunset)}</div>
                  <div><b>দিনমান:</b> {p.dinmanDays !== null ? formatDandaPalaBn(p.dinmanDays) : "—"}</div>
                  <div><b>রাত্রিমান:</b> {p.ratrimanDays !== null ? formatDandaPalaBn(p.ratrimanDays) : "—"}</div>
                  <div><b>ইষ্টকাল:</b> {p.ishtakalDays !== null ? formatDandaPalaBn(p.ishtakalDays) : "—"}</div>
                  <div><b>বাংলা তারিখ:</b> {bengaliDateText(r)}</div>
                  <div><b>গণ:</b> {r.moon.gana}</div>
                  <div><b>বর্ণ:</b> {r.moon.varna}</div>
                  <div><b>যোনি:</b> {r.moon.yoni}</div>
                  <div><b>নাড়ী:</b> {r.moon.nadi}</div>
                  <div><b>বশ্য:</b> {r.moon.vashya}</div>
                  <div><b>রাশ্যধিপতি:</b> {PLANET_BN[r.moon.rashiLord]}</div>
                </div>
              </div>
            </div>

            <div className="p2-col">
              <DashaTable
                title="বিংশোত্তরী মহাদশা"
                rows={r.vimshottari.periods}
                note={`জন্মকালে ${PLANET_BN[r.vimshottari.birthLord]} দশা ভোগ্য ${formatYmdBn(r.vimshottari.balanceYears)}`}
                today={today}
              />
              <DashaTable
                title="অষ্টোত্তরী মহাদশা"
                rows={r.ashtottari.periods}
                note={`জন্মকালে ${PLANET_BN[r.ashtottari.birthLord]} দশা ভোগ্য ${formatYmdBn(r.ashtottari.balanceYears)}`}
                today={today}
              />
            </div>

            <div className="p2-col">
              <div className="patra-box">
                <div className="box-title">নবাংশ চক্র</div>
                <div className="chart-wrap small">
                  <KundaliChart style={chartStyle} lagnaSign={d9.lagnaSign} items={d9.items} centerText={["নবাংশ", `লগ্ন: ${RASHI_BN[r.lagna.navamsha]}`]} />
                </div>
              </div>
              <BrandBox brand={brand} />
            </div>
          </div>

          <Ribbon>শ্রীশ্রীনবগ্রহপ্রসাদাৎ চিরং জীবতু · শুভমস্তু</Ribbon>
          <footer className="p-footer">
            আশীর্বাদ: সৃষ্টিকর্তার কৃপায় {genderWord(r)} দীর্ঘায়ু, সুস্বাস্থ্য ও সৌভাগ্যের অধিকারী হোক।
          </footer>
        </PageFrame>
      </div>
    );
  },
);

function DashaTable({
  title,
  rows,
  note,
  today,
}: {
  title: string;
  rows: KundaliResult["vimshottari"]["periods"];
  note: string;
  today: Date;
}) {
  return (
    <div className="dasha">
      <table className="grid-table">
        <thead>
          <tr>
            <th colSpan={4} className="caption">{title}</th>
          </tr>
          <tr>
            <th>দশা</th>
            <th>বছর</th>
            <th>শুরু</th>
            <th>শেষ</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.lord + row.start} className={isCurrentPeriod(row.start, row.end, today) ? "current" : ""}>
              <td className="strong">{PLANET_BN[row.lord]}</td>
              <td>{toBn(row.years)}</td>
              <td className="mono">{dashaDate(row.start)}</td>
              <td className="mono">{dashaDate(row.end)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="dasha-note">{note}</div>
    </div>
  );
}

export default Patra;
