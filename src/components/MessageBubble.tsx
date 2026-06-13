"use client";

import * as React from "react";
import { Box, Paper, Typography, Chip, Stack } from "@mui/material";
import BuildIcon from "@mui/icons-material/Build";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ReactMarkdown from "react-markdown";
import { A2AMessage, Artifact } from "@/lib/a2a-types";
import { GENERATIVE_COMPONENTS, GenerativeComponentName } from "./generative-registry";

function ToolBubble({ message }: { message: A2AMessage }) {
  const meta = message.metadata;
  if (!meta || (meta.type !== "tool-call" && meta.type !== "tool-call-result")) return null;

  const isCall = meta.type === "tool-call";
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ my: 0.5, opacity: 0.75 }}>
      {isCall ? <BuildIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" color="success" />}
      <Chip
        size="small"
        variant="outlined"
        label={isCall ? `Calling ${meta.toolCallName}...` : `${meta.toolCallName} -> result`}
      />
    </Stack>
  );
}

function GenerativeArtifact({ artifact, onAction }: { artifact: Artifact; onAction?: (prompt: string) => void }) {
  const meta = artifact.metadata;
  if (!meta || meta.type !== "generative-ui") return null;

  const Component = GENERATIVE_COMPONENTS[meta.component as GenerativeComponentName];
  if (!Component) {
    return (
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="body2" color="error">
          Unknown generative component: {meta.component}
        </Typography>
      </Paper>
    );
  }

  const dataPart = artifact.parts.find((p) => p.kind === "data");
  const data = (dataPart && dataPart.kind === "data" ? dataPart.data : {}) as Record<string, unknown>;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp = Component as any;
  return (
    <Box sx={{ mt: 1 }}>
      <Comp {...data} onAction={onAction} />
    </Box>
  );
}

export default function MessageBubble({
  message,
  onAction,
}: {
  message: A2AMessage;
  onAction?: (prompt: string) => void;
}) {
  const meta = message.metadata;
  const isUser = message.role === "user";

  if (meta?.type === "tool-call" || meta?.type === "tool-call-result") {
    return <ToolBubble message={message} />;
  }

  const textParts = message.parts.filter((p) => p.kind === "text");

  return (
    <Box sx={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", mb: 1.5 }}>
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          maxWidth: "85%",
          bgcolor: isUser ? "primary.main" : "background.paper",
          color: isUser ? "primary.contrastText" : "text.primary",
          border: isUser ? "none" : "1px solid",
          borderColor: "divider",
        }}
      >
        {textParts.map((p, i) => (
          <Box key={i} sx={{ "& p": { m: 0 }, "& p + p": { mt: 1 } }}>
            <ReactMarkdown>{(p as { kind: "text"; text: string }).text}</ReactMarkdown>
          </Box>
        ))}
      </Paper>
    </Box>
  );
}

export function ArtifactList({ artifacts, onAction }: { artifacts: Artifact[]; onAction?: (prompt: string) => void }) {
  if (!artifacts.length) return null;
  return (
    <Stack spacing={1.5} sx={{ mb: 2 }}>
      {artifacts.map((a) => (
        <GenerativeArtifact key={a.artifactId} artifact={a} onAction={onAction} />
      ))}
    </Stack>
  );
}
