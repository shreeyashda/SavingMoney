import { NextRequest, NextResponse } from "next/server";
import { handleMessage } from "@/lib/agent-logic";
import { createUserMessage, taskToCopilotKitResponse } from "@/lib/protocol-adapters";

export async function GET() {
  return NextResponse.json({
    name: "UniSave CopilotKit action adapter",
    runtime: "local",
    actions: [
      {
        name: "askUniSave",
        description: "Ask the UniSave money agent and return text plus A2UI generative components.",
        parameters: [{ name: "message", type: "string", required: true }],
      },
    ],
    agUiEndpoint: "/api/ag-ui",
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    action?: string;
    message?: string;
    text?: string;
    arguments?: { message?: string };
    contextId?: string;
  };

  const text = body.arguments?.message ?? body.message ?? body.text ?? "help";
  const task = await handleMessage(createUserMessage(text, body.contextId));
  return NextResponse.json(taskToCopilotKitResponse(task));
}
