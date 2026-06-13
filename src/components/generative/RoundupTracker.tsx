"use client";

import * as React from "react";
import { Card, CardContent, Typography, Stack, Checkbox, List, ListItem, ListItemIcon, ListItemText, Divider, Box } from "@mui/material";

interface Transaction {
  merchant: string;
  amount: number;
  roundup: number;
}

export interface RoundupTrackerProps {
  transactions: Transaction[];
  weeklyTotal: number;
  yearlyProjection: number;
  currency: string;
}

const fmt = (n: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(n);

export default function RoundupTracker({ transactions, currency }: RoundupTrackerProps) {
  const [checked, setChecked] = React.useState<boolean[]>(transactions.map(() => true));

  const total = transactions.reduce((sum, t, i) => sum + (checked[i] ? t.roundup : 0), 0);

  return (
    <Card variant="outlined" sx={{ maxWidth: 420 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Spare-change Round-ups
        </Typography>
        <List dense disablePadding>
          {transactions.map((t, i) => (
            <ListItem
              key={i}
              disableGutters
              secondaryAction={
                <Typography variant="body2" color="primary">
                  +{fmt(t.roundup, currency)}
                </Typography>
              }
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Checkbox
                  edge="start"
                  size="small"
                  checked={checked[i]}
                  onChange={(_, v) => setChecked((prev) => prev.map((p, idx) => (idx === i ? v : p)))}
                />
              </ListItemIcon>
              <ListItemText primary={t.merchant} secondary={fmt(t.amount, currency)} />
            </ListItem>
          ))}
        </List>
        <Divider sx={{ my: 1 }} />
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="subtitle2">This week's round-ups</Typography>
          <Typography variant="subtitle2" color="primary">
            {fmt(total, currency)}
          </Typography>
        </Stack>
        <Box sx={{ mt: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            About {fmt(total * 52, currency)} per year if invested automatically
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
