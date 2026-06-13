/**
 * Minimal A2A protocol types — the subset this app needs.
 * Mirrors the shapes from https://a2aproject.github.io/A2A/latest/topics/key-concepts/
 */

export type PartKind = "text" | "data" | "file";

export interface TextPart {
  kind: "text";
  text: string;
}

export interface DataPart<T = unknown> {
  kind: "data";
  data: T;
}

export type Part = TextPart | DataPart;

export type ToolMetadata =
  | {
      type: "tool-call";
      toolCallId: string;
      toolCallName: string;
    }
  | {
      type: "tool-call-result";
      toolCallId: string;
      toolCallName: string;
    }
  | {
      // Generative UI metadata (A2UI-style): tells the client which
      // React component to render for a DataPart artifact.
      type: "generative-ui";
      component: string;
    }
  | undefined;

export interface A2AMessage {
  messageId: string;
  role: "user" | "agent";
  contextId: string;
  parts: Part[];
  metadata?: ToolMetadata;
}

export interface Artifact {
  artifactId: string;
  name: string;
  parts: Part[];
  metadata?: ToolMetadata;
}

export type TaskState = "submitted" | "working" | "completed" | "failed";

export interface Task {
  id: string;
  contextId: string;
  status: { state: TaskState };
  history: A2AMessage[];
  artifacts: Artifact[];
}

export interface SendMessageRequest {
  jsonrpc: "2.0";
  id: string;
  method: "message/send";
  params: {
    message: A2AMessage;
  };
}

export interface SendMessageResponse {
  jsonrpc: "2.0";
  id: string;
  result?: Task;
  error?: { code: number; message: string };
}
