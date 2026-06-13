# UniSave

UniSave is a student money assistant that combines CopilotKit-style actions, AG-UI events, A2UI generative UI artifacts, and LinkUp retrieval in one Next.js app.

The demo turns finance prompts into interactive widgets: budget sliders, savings plans, ISA allocation cards, round-up trackers, and LinkUp evidence cards.

## Required Stack

- CopilotKit + AG-UI: `/api/copilotkit` exposes an action-style adapter and `/api/ag-ui` emits run, tool, text, and generative UI events.
- A2UI: agent artifacts use `metadata: { type: "generative-ui", component }` and render through `src/components/generative-registry.ts`.
- LinkUp: `src/lib/linkup.ts` calls LinkUp with `LINKUP_API_KEY` when configured and uses deterministic demo fallback results when no key is present.

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Optional LinkUp live mode:

```bash
cp .env.example .env.local
# set LINKUP_API_KEY in .env.local
npm run dev
```

## Verification Commands

```bash
npm run build
```

```bash
curl "http://localhost:3000/api/linkup?q=isa"
curl -X POST "http://localhost:3000/api/ag-ui" -H "Content-Type: application/json" -d "{\"message\":\"Suggest a low risk investment for my ISA\"}"
curl -X POST "http://localhost:3000/api/copilotkit" -H "Content-Type: application/json" -d "{\"arguments\":{\"message\":\"Show my budget breakdown\"}}"
```

## Demo Flow

1. Open the app and show the integration badges: CopilotKit, AG-UI, A2UI, LinkUp.
2. Click "Suggest a low-risk ISA" and show the tool call, ISA allocation widget, and LinkUp evidence card.
3. Click "Show my budget breakdown" and move a slider to show the A2UI component is interactive.
4. Hit `/api/ag-ui` in the recording or console to show AG-UI event output.
5. Hit `/api/copilotkit` to show the CopilotKit action adapter returning the same task and generative UI payload.

## Submission Checklist

- Demo video: record the demo flow above.
- Social media post: mention UniSave, CopilotKit + AG-UI, A2UI, and LinkUp.
- GitHub repo: create a public repo from this folder and include `.env.example`, not `.env.local`.

## Architecture

```text
src/
  app/
    api/agent/route.ts        A2A JSON-RPC server and Agent Card
    api/ag-ui/route.ts        AG-UI event adapter
    api/copilotkit/route.ts   CopilotKit action adapter
    api/linkup/route.ts       LinkUp search smoke-test endpoint
    .well-known/agent.json/   Agent Card discovery
    page.tsx                  App shell
  lib/
    agent-logic.ts            Intent logic, tool calls, LinkUp evidence, A2UI artifacts
    linkup.ts                 LinkUp live/demo retrieval helper
    protocol-adapters.ts      AG-UI and CopilotKit response adapters
    a2a-types.ts              Minimal A2A/A2UI type definitions
  components/
    ChatWindow.tsx            Chat client and integration badges
    MessageBubble.tsx         Text, tool-call, and artifact rendering
    generative-registry.ts    A2UI component registry
    generative/               Interactive widgets
```

Financial figures are illustrative sample data for demo purposes and are not financial advice.
