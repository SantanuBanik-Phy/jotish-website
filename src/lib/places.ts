// Place search via the Open-Meteo geocoding API (free, no key, CORS enabled),
// with a small built-in list used when the API is unreachable.
export interface Place {
  name: string;
  detail: string;
  lat: number;
  lon: number;
  timezone: string;
}

export const BUILTIN_PLACES: Place[] = [
  ["কলকাতা", "Kolkata, West Bengal, India", 22.5726, 88.3639, "Asia/Kolkata"],
  ["হাওড়া", "Howrah, West Bengal, India", 22.5958, 88.2636, "Asia/Kolkata"],
  ["দুর্গাপুর", "Durgapur, West Bengal, India", 23.5204, 87.3119, "Asia/Kolkata"],
  ["আসানসোল", "Asansol, West Bengal, India", 23.6739, 86.9524, "Asia/Kolkata"],
  ["শিলিগুড়ি", "Siliguri, West Bengal, India", 26.7271, 88.3953, "Asia/Kolkata"],
  ["বর্ধমান", "Bardhaman, West Bengal, India", 23.2324, 87.8615, "Asia/Kolkata"],
  ["কৃষ্ণনগর", "Krishnanagar, West Bengal, India", 23.4058, 88.4906, "Asia/Kolkata"],
  ["মেদিনীপুর", "Medinipur, West Bengal, India", 22.4257, 87.3199, "Asia/Kolkata"],
  ["বহরমপুর", "Baharampur, West Bengal, India", 24.1047, 88.2515, "Asia/Kolkata"],
  ["মালদা", "English Bazar, Malda, India", 25.0108, 88.1411, "Asia/Kolkata"],
  ["বাঁকুড়া", "Bankura, West Bengal, India", 23.2324, 87.0716, "Asia/Kolkata"],
  ["আগরতলা", "Agartala, Tripura, India", 23.8315, 91.2868, "Asia/Kolkata"],
  ["গুয়াহাটি", "Guwahati, Assam, India", 26.1445, 91.7362, "Asia/Kolkata"],
  ["শিলচর", "Silchar, Assam, India", 24.8333, 92.7789, "Asia/Kolkata"],
  ["দিল্লি", "New Delhi, India", 28.6139, 77.209, "Asia/Kolkata"],
  ["মুম্বাই", "Mumbai, India", 19.076, 72.8777, "Asia/Kolkata"],
  ["ঢাকা", "Dhaka, Bangladesh", 23.8103, 90.4125, "Asia/Dhaka"],
  ["চট্টগ্রাম", "Chattogram, Bangladesh", 22.3569, 91.7832, "Asia/Dhaka"],
  ["খুলনা", "Khulna, Bangladesh", 22.8456, 89.5403, "Asia/Dhaka"],
  ["সাতক্ষীরা", "Satkhira, Bangladesh", 22.7185, 89.0705, "Asia/Dhaka"],
  ["রাজশাহী", "Rajshahi, Bangladesh", 24.3745, 88.6042, "Asia/Dhaka"],
  ["সিলেট", "Sylhet, Bangladesh", 24.8949, 91.8687, "Asia/Dhaka"],
  ["বরিশাল", "Barishal, Bangladesh", 22.701, 90.3535, "Asia/Dhaka"],
  ["ময়মনসিংহ", "Mymensingh, Bangladesh", 24.7471, 90.4203, "Asia/Dhaka"],
].map(([name, detail, lat, lon, timezone]) => ({
  name: name as string,
  detail: detail as string,
  lat: lat as number,
  lon: lon as number,
  timezone: timezone as string,
}));

interface OpenMeteoResult {
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
}

function builtinMatches(q: string): Place[] {
  const s = q.trim().toLowerCase();
  return BUILTIN_PLACES.filter(
    (p) => p.name.includes(q.trim()) || p.detail.toLowerCase().includes(s),
  );
}

export async function searchPlaces(q: string, signal?: AbortSignal): Promise<Place[]> {
  const query = q.trim();
  if (query.length < 2) return [];
  const local = builtinMatches(query);
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?count=8&format=json&language=en&name=${encodeURIComponent(query)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return local;
    const data = (await res.json()) as { results?: OpenMeteoResult[] };
    const remote: Place[] = (data.results ?? [])
      .filter((r) => r.timezone)
      .map((r) => ({
        name: r.name,
        detail: [r.admin2, r.admin1, r.country].filter(Boolean).join(", "),
        lat: r.latitude,
        lon: r.longitude,
        timezone: r.timezone!,
      }));
    return [...local, ...remote].slice(0, 10);
  } catch {
    return local;
  }
}
