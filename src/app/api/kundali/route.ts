import type { BirthInput } from "@/lib/astro/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: BirthInput;
  try {
    body = (await request.json()) as BirthInput;
  } catch {
    return Response.json({ error: "অবৈধ অনুরোধ" }, { status: 400 });
  }
  let computeKundali: typeof import("@/lib/astro/kundali").computeKundali;
  try {
    // Loaded lazily so a missing native binary yields a readable error.
    ({ computeKundali } = await import("@/lib/astro/kundali"));
  } catch (e) {
    console.error("ephemeris load failed", e);
    return Response.json({ error: "গণনা ইঞ্জিন চালু করা যায়নি (সার্ভার)" }, { status: 500 });
  }
  try {
    return Response.json(computeKundali(body));
  } catch (e) {
    const msg = e instanceof Error ? e.message : "গণনায় সমস্যা হয়েছে";
    return Response.json({ error: msg }, { status: 422 });
  }
}
