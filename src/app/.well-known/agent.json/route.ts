import { NextResponse } from "next/server";
import { AGENT_CARD } from "@/lib/agent-card";

export async function GET() {
  return NextResponse.json(AGENT_CARD);
}
