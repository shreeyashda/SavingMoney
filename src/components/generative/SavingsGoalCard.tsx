"use client";

import * as React from "react";
import { Box, Card, CardContent, Typography, LinearProgress, Stack, Button, Chip } from "@mui/material";
import SavingsIcon from "@mui/icons-material/Savings";

interface Plan {
  weekly: number;
  weeks: number;
  etaLabel: string;
}

export interface SavingsGoalCardProps {
  goalName: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  plans: Plan[];
  onAction?: (prompt: string) => void;
}

const fmt = (n: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(n);

export default function SavingsGoalCard({
  goalName,
  targetAmount,
  currentAmount,
  currency,
  plans,
  onAction,
}: SavingsGoalCardProps) {
  const [selected, setSelected] = React.useState<number | null>(null);
  const progress = Math.min(100, (currentAmount / targetAmount) * 100);
  const chosen = selected !== null ? plans[selected] : null;

  return (
    <Card variant="outlined" sx={{ maxWidth: 420 }}>
      <CardContent>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
          <SavingsIcon color="primary" />
          <Typography variant="h6" component="div" sx={{ textTransform: "capitalize" }}>
            {goalName}
          </Typography>
        </Stack>

        <Typography variant="body2" color="text.secondary" gutterBottom>
          {fmt(currentAmount, currency)} of {fmt(targetAmount, currency)} saved
        </Typography>
        <LinearProgress variant="determinate" value={progress} sx={{ height: 10, borderRadius: 5, mb: 2 }} />

        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Pick a weekly contribution
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
          {plans.map((p, i) => (
            <Chip
              key={p.weekly}
              label={`${fmt(p.weekly, currency)}/wk -> ${p.etaLabel}`}
              color={selected === i ? "primary" : "default"}
              onClick={() => setSelected(i)}
              variant={selected === i ? "filled" : "outlined"}
            />
          ))}
        </Stack>

        {chosen && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              At {fmt(chosen.weekly, currency)}/week you'll reach your goal in{" "}
              <strong>{chosen.etaLabel}</strong>.
            </Typography>
            <Button
              size="small"
              variant="contained"
              onClick={() =>
                onAction?.(
                  `Set up a recurring transfer of ${fmt(chosen.weekly, currency)} per week toward my ${goalName} goal.`
                )
              }
            >
              Set up this plan
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
