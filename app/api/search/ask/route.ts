import { NextResponse } from "next/server";
import { askKnowledge } from "@/lib/search/ask";
import { parseSearchSources } from "@/lib/search/sources";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: { q?: unknown; category?: unknown; sources?: unknown };
  try {
    body = (await request.json()) as { q?: unknown; category?: unknown; sources?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid search request." }, { status: 400 });
  }

  const query = typeof body.q === "string" ? body.q.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : undefined;
  const sources = parseSearchSources(
    Array.isArray(body.sources) ? body.sources.filter((item): item is string => typeof item === "string") : undefined,
  );
  if (query.length < 2) {
    return NextResponse.json({ result: null });
  }

  const result = await askKnowledge(query, { category: category || undefined, sources });
  return NextResponse.json({ result });
}
