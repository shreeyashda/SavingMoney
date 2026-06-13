"use client";

import * as React from "react";
import { Box, Card, CardContent, Typography, Slider, Stack, Chip } from "@mui/material";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface Category {
  name: string;
  value: number;
}

export interface BudgetBreakdownProps {
  income: number;
  categories: Category[];
  leftover: number;
  currency: string;
}

const COLORS = ["#1B6E5B", "#FF8A5B", "#3E92CC", "#D9A441", "#7E57C2", "#9E9E9E"];

const fmt = (n: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(n);

export default function BudgetBreakdown({ income, categories, leftover: initialLeftover, currency }: BudgetBreakdownProps) {
  const [values, setValues] = React.useState<number[]>(categories.map((c) => c.value));

  const spend = values.reduce((a, v) => a + v, 0);
  const leftover = income - spend;

  const data = categories.map((c, i) => ({ name: c.name, value: values[i] }));

  return (
    <Card variant="outlined" sx={{ maxWidth: 480 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Monthly Budget
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Income: {fmt(income, currency)}
        </Typography>

        <Box sx={{ width: "100%", height: 200 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => fmt(v, currency)} />
            </PieChart>
          </ResponsiveContainer>
        </Box>

        <Stack spacing={1.5} sx={{ mt: 1 }}>
          {categories.map((c, i) => (
            <Box key={c.name}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: COLORS[i % COLORS.length] }} />
                  <Typography variant="body2">{c.name}</Typography>
                </Stack>
                <Typography variant="body2">{fmt(values[i], currency)}</Typography>
              </Stack>
              <Slider
                size="small"
                min={0}
                max={Math.max(income, c.value * 2)}
                value={values[i]}
                onChange={(_, v) =>
                  setValues((prev) => prev.map((p, idx) => (idx === i ? (v as number) : p)))
                }
              />
            </Box>
          ))}
        </Stack>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
          <Typography variant="subtitle2">Left to save / spend</Typography>
          <Chip
            label={fmt(leftover, currency)}
            color={leftover >= 0 ? "primary" : "error"}
            variant="filled"
          />
        </Stack>
      </CardContent>
    </Card>
  );
}
