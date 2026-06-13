import { v4 as uuid } from "uuid";
import { A2AMessage, Task } from "./a2a-types";

export interface AgUiEvent {
  type: string;
  runId: string;
  messageId?: string;
  toolCallId?: string;
  name?: string;
  content?: string;
  data?: unknown;
}

export function createUserMessage(text: string, contextId = uuid()): A2AMessage {
  return {
    messageId: uuid(),
    role: "user",
    contextId,
    parts: [{ kind: "text", text }],
  };
}

export function taskToAgUiEvents(task: Task): AgUiEvent[] {
  const runId = task.id;
  const events: AgUiEvent[] = [{ type: "RUN_STARTED", runId, data: { contextId: task.contextId } }];

  for (const message of task.history) {
    if (message.role !== "agent") continue;
    if (message.metadata?.type === "tool-call") {
      events.push({
        type: "TOOL_CALL_START",
        runId,
        messageId: message.messageId,
        toolCallId: message.metadata.toolCallId,
        name: message.metadata.toolCallName,
      });
    }
    if (message.metadata?.type === "tool-call-result") {
      events.push({
        type: "TOOL_CALL_END",
        runId,
        messageId: message.messageId,
        toolCallId: message.metadata.toolCallId,
        name: message.metadata.toolCallName,
        data: message.parts.find((part) => part.kind === "data"),
      });
    }
    for (const part of message.parts) {
      if (part.kind === "text") {
        events.push({ type: "TEXT_MESSAGE_CONTENT", runId, messageId: message.messageId, content: part.text });
      }
    }
  }

  for (const artifact of task.artifacts) {
    if (artifact.metadata?.type !== "generative-ui") continue;
    events.push({
      type: "GENERATIVE_UI",
      runId,
      messageId: artifact.artifactId,
      name: artifact.metadata.component,
      data: artifact.parts.find((part) => part.kind === "data"),
    });
  }

  events.push({ type: "RUN_FINISHED", runId, data: { status: task.status.state } });
  return events;
}

export function taskToCopilotKitResponse(task: Task) {
  const assistantMessage = [...task.history]
    .reverse()
    .find((message) => message.role === "agent" && message.parts.some((part) => part.kind === "text"));

  return {
    threadId: task.contextId,
    runId: task.id,
    message:
      assistantMessage?.parts
        .filter((part) => part.kind === "text")
        .map((part) => (part.kind === "text" ? part.text : ""))
        .join("\n") ?? "",
    actions: task.history
      .filter((message) => message.metadata?.type === "tool-call")
      .map((message) => ({
        name: message.metadata?.type === "tool-call" ? message.metadata.toolCallName : "unknown",
        id: message.metadata?.type === "tool-call" ? message.metadata.toolCallId : message.messageId,
      })),
    generativeUI: task.artifacts.map((artifact) => ({
      name: artifact.name,
      component: artifact.metadata?.type === "generative-ui" ? artifact.metadata.component : null,
      props: artifact.parts.find((part) => part.kind === "data"),
    })),
    task,
  };
}
