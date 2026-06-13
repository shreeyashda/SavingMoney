"use client";

import * as React from "react";
import { Card, CardContent, Typography, Stack, LinearProgress, Box, ToggleButton, ToggleButtonGroup, Alert } from "@mui/material";

interface Option {
  name: string;
  allocation: number;
  blurb: string;
}

export interface InvestmentSuggestionProps {
  risk: "low" | "medium" | "high";
  options: Option[];
  disclaimer: string;
  onAction?: (prompt: string) => void;
}

export default function InvestmentSuggestion({ risk, options, disclaimer, onAction }: InvestmentSuggestionProps) {
  return (
    <Card variant="outlined" sx={{ maxWidth: 460 }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="h6">Sample ISA Allocation</Typography>
          <ToggleButtonGroup
            size="small"
            value={risk}
            exclusive
            onChange={(_, val) => val && onAction?.(`Suggest a ${val} risk investment for my ISA`)}
          >
            <ToggleButton value="low">Low</ToggleButton>
            <ToggleButton value="medium">Medium</ToggleButton>
            <ToggleButton value="high">High</ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <Stack spacing={1.5}>
          {options.map((o) => (
            <Box key={o.name}>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" fontWeight={600}>
                  {o.name}
                </Typography>
                <Typography variant="body2">{o.allocation}%</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={o.allocation} sx={{ height: 8, borderRadius: 4, my: 0.5 }} />
              <Typography variant="caption" color="text.secondary">
                {o.blurb}
              </Typography>
            </Box>
          ))}
        </Stack>

        <Alert severity="info" sx={{ mt: 2 }}>
          {disclaimer}
        </Alert>
      </CardContent>
    </Card>
  );
}
