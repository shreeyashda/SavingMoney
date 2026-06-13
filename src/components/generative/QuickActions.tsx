"use client";

import * as React from "react";
import { Card, CardContent, Typography, Stack, Button } from "@mui/material";

interface Action {
  label: string;
  prompt: string;
}

export interface QuickActionsProps {
  actions: Action[];
  onAction?: (prompt: string) => void;
}

export default function QuickActions({ actions, onAction }: QuickActionsProps) {
  return (
    <Card variant="outlined" sx={{ maxWidth: 420 }}>
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>
          Try one of these:
        </Typography>
        <Stack spacing={1}>
          {actions.map((a) => (
            <Button key={a.label} variant="outlined" size="small" onClick={() => onAction?.(a.prompt)} sx={{ justifyContent: "flex-start" }}>
              {a.label}
            </Button>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
