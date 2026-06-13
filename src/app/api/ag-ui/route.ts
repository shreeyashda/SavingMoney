import { NextRequest, NextResponse } from "next/server";
import { handleMessage } from "@/lib/agent-logic";
import { createUserMessage, taskToAgUiEvents } from "@/lib/protocol-adapters";

export async function GET() {
  return NextResponse.json({
    name: "UniSave AG-UI adapter",
    events: ["RUN_STARTED", "TOOL_CALL_START", "TOOL_CALL_END", "TEXT_MESSAGE_CONTENT", "GENERATIVE_UI", "RUN_FINISHED"],
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { message?: string; text?: string; contextId?: string };
  const text = body.message ?? body.text ?? "help";
  const task = await handleMessage(createUserMessage(text, body.contextId));
  return NextResponse.json({ events: taskToAgUiEvents(task), task });
}
