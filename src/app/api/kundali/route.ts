import { computeKundali } from "@/lib/astro/kundali";
import type { BirthInput } from "@/lib/astro/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: BirthInput;
  try {
    body = (await request.json()) as BirthInput;
  } catch {
    return Response.json({ error: "অবৈধ অনুরোধ" }, { status: 400 });
  }
  try {
    const result = computeKundali(body);
    return Response.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "গণনায় সমস্যা হয়েছে";
    return Response.json({ error: msg }, { status: 422 });
  }
}
