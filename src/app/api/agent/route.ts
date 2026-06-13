import { NextRequest, NextResponse } from "next/server";
import { handleMessage } from "@/lib/agent-logic";
import { AGENT_CARD } from "@/lib/agent-card";
import { SendMessageRequest, SendMessageResponse } from "@/lib/a2a-types";

// Agent Card — served at /api/agent and conventionally also exposed at
// /.well-known/agent.json (see route in src/app/.well-known/agent.json).

export async function GET() {
  return NextResponse.json(AGENT_CARD);
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as SendMessageRequest;

  if (body.method !== "message/send") {
    const errorResponse: SendMessageResponse = {
      jsonrpc: "2.0",
      id: body.id,
      error: { code: -32601, message: "Method not found" },
    };
    return NextResponse.json(errorResponse, { status: 400 });
  }

  const task = await handleMessage(body.params.message);

  const response: SendMessageResponse = {
    jsonrpc: "2.0",
    id: body.id,
    result: task,
  };

  return NextResponse.json(response);
}
