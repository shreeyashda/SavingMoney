import { NextRequest, NextResponse } from "next/server";
import { searchLinkUp } from "@/lib/linkup";

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q") ?? "student budgeting";
  const results = await searchLinkUp(query);
  return NextResponse.json({
    query,
    mode: results[0]?.source === "linkup" ? "live" : "demo-fallback",
    results,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { q?: string; query?: string };
  const query = body.q ?? body.query ?? "student budgeting";
  const results = await searchLinkUp(query);
  return NextResponse.json({
    query,
    mode: results[0]?.source === "linkup" ? "live" : "demo-fallback",
    results,
  });
}
