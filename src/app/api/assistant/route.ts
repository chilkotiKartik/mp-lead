import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { answer } from "@/lib/assistant";

const body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .min(1)
    .max(20),
});

// Simple per-instance rate limit: 20 questions per minute per IP.
const hits = new Map<string, number[]>();

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 20) {
    return NextResponse.json({ error: "You're asking quickly — please wait a moment." }, { status: 429 });
  }
  hits.set(ip, [...recent, now]);

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const reply = await answer(parsed.data.messages);
  return NextResponse.json(reply);
}
