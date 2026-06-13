"use client";

import * as React from "react";
import { v4 as uuid } from "uuid";
import {
  Box,
  Container,
  Paper,
  TextField,
  IconButton,
  Stack,
  Typography,
  Avatar,
  CircularProgress,
  Chip,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import SavingsIcon from "@mui/icons-material/Savings";
import { A2AMessage, SendMessageRequest, SendMessageResponse } from "@/lib/a2a-types";
import MessageBubble, { ArtifactList } from "./MessageBubble";

/**
 * Minimal A2A client: POSTs a `message/send` JSON-RPC request to the
 * agent's endpoint and returns the resulting Task.
 */
async function sendA2AMessage(message: A2AMessage) {
  const req: SendMessageRequest = {
    jsonrpc: "2.0",
    id: uuid(),
    method: "message/send",
    params: { message },
  };
  const res = await fetch("/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  const json = (await res.json()) as SendMessageResponse;
  if (json.error) throw new Error(json.error.message);
  return json.result!;
}

export default function ChatWindow() {
  const [contextId] = React.useState(() => uuid());
  const [history, setHistory] = React.useState<A2AMessage[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const send = React.useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      const userMessage: A2AMessage = {
        messageId: uuid(),
        role: "user",
        contextId,
        parts: [{ kind: "text", text }],
      };
      setHistory((h) => [...h, userMessage]);
      setInput("");
      setLoading(true);
      try {
        const task = await sendA2AMessage(userMessage);
        // history from the task includes the user message again plus agent
        // messages (tool-call, tool-call-result, reply) — append only the
        // agent-generated ones, then a synthetic message carrying the
        // generative-ui artifacts so they render inline, in order.
        const newAgentMessages = task.history.filter((m) => m.role === "agent");
        const artifactsMessage: A2AMessage = {
          messageId: `artifacts-${task.id}`,
          role: "agent",
          contextId,
          parts: [{ kind: "data", data: task.artifacts }],
          metadata: { type: "generative-ui", component: "__artifacts__" } as never,
        };
        setHistory((h) => [...h, ...newAgentMessages, ...(task.artifacts.length ? [artifactsMessage] : [])]);
      } catch (e) {
        setHistory((h) => [
          ...h,
          {
            messageId: uuid(),
            role: "agent",
            contextId,
            parts: [{ kind: "text", text: `Something went wrong: ${(e as Error).message}` }],
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [contextId]
  );

  // Kick off with the help intent so the user sees quick actions immediately.
  React.useEffect(() => {
    send("help");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [history]);

  return (
    <Container maxWidth="sm" sx={{ height: "100vh", display: "flex", flexDirection: "column", py: 2 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
        <Avatar sx={{ bgcolor: "primary.main" }}>
          <SavingsIcon />
        </Avatar>
        <Box>
          <Typography variant="h6" sx={{ lineHeight: 1.1 }}>
            UniSave
          </Typography>
          <Typography variant="caption" color="text.secondary">
            CopilotKit + AG-UI, A2UI, LinkUp
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={0.75} sx={{ mb: 1, flexWrap: "wrap", gap: 0.75 }}>
        {["CopilotKit", "AG-UI", "A2UI", "LinkUp"].map((name) => (
          <Chip key={name} size="small" label={name} color="primary" variant="outlined" />
        ))}
      </Stack>

      <Paper
        variant="outlined"
        ref={scrollRef}
        sx={{ flex: 1, overflowY: "auto", p: 2, bgcolor: "background.default" }}
      >
        {history.map((m) => {
          if (m.metadata && (m.metadata as { component?: string }).component === "__artifacts__") {
            const artifacts = (m.parts[0] as { kind: "data"; data: unknown }).data as import("@/lib/a2a-types").Artifact[];
            return <ArtifactList key={m.messageId} artifacts={artifacts} onAction={send} />;
          }
          return <MessageBubble key={m.messageId} message={m} onAction={send} />;
        })}
        {loading && (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
            <CircularProgress size={16} />
            <Typography variant="caption" color="text.secondary">
              UniSave is thinking...
            </Typography>
          </Stack>
        )}
      </Paper>

      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Ask about budgeting, saving, or investing..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send(input);
          }}
        />
        <IconButton color="primary" onClick={() => send(input)} disabled={loading}>
          <SendIcon />
        </IconButton>
      </Stack>
    </Container>
  );
}
