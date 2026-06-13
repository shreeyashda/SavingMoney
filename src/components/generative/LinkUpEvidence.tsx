"use client";

import * as React from "react";
import { Chip, Link, Paper, Stack, Typography } from "@mui/material";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import type { LinkUpResult } from "@/lib/linkup";

export default function LinkUpEvidence({ results }: { results: LinkUpResult[] }) {
  if (!results?.length) return null;

  return (
    <Paper variant="outlined" sx={{ p: 1.5 }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
        <TravelExploreIcon fontSize="small" color="primary" />
        <Typography variant="subtitle2">LinkUp evidence</Typography>
        <Chip size="small" label={results[0].source === "linkup" ? "live" : "demo fallback"} />
      </Stack>
      <Stack spacing={1}>
        {results.map((result) => (
          <Stack key={`${result.title}-${result.url}`} spacing={0.25}>
            {result.url ? (
              <Link href={result.url} target="_blank" rel="noreferrer" variant="body2" underline="hover">
                {result.title}
              </Link>
            ) : (
              <Typography variant="body2">{result.title}</Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {result.snippet}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}
