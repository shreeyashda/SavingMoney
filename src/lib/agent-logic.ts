import { v4 as uuid } from "uuid";
import { A2AMessage, Artifact, Task } from "./a2a-types";
import { LinkUpResult, searchLinkUp } from "./linkup";

interface IntentResult {
  result: Record<string, unknown>;
  artifacts: Artifact[];
  reply: string;
}

interface Intent {
  toolCallName: string;
  run: (text: string, contextId: string) => Promise<IntentResult>;
}

const GBP = (n: number) => `GBP ${n.toFixed(2)}`;

function evidenceArtifact(contextId: string, results: LinkUpResult[]): Artifact {
  return {
    artifactId: uuid(),
    name: "linkup-evidence",
    metadata: { type: "generative-ui", component: "LinkUpEvidence" },
    parts: [{ kind: "data", data: { results, contextId } }],
  };
}

function extractAmount(text: string): number | null {
  const match = text.match(/(?:GBP|pounds?)?\s?(\d+(?:\.\d{1,2})?)/i);
  return match ? parseFloat(match[1]) : null;
}

function extractGoalName(text: string): string {
  const match = text.match(/for (?:an? |my )?([a-zA-Z0-9 ]{2,30})/i);
  if (match) return match[1].trim().replace(/[.?!]$/, "");
  return "your goal";
}

const savingsGoalIntent: Intent = {
  toolCallName: "create_savings_goal",
  run: async (text, contextId) => {
    const target = extractAmount(text) ?? 500;
    const name = extractGoalName(text);
    const weeklyOptions = [10, 20, 35];
    const weeksTo = weeklyOptions.map((w) => Math.ceil(target / w));
    const linkupResults = await searchLinkUp(`student savings goal ${name} ${target}`);

    const artifact: Artifact = {
      artifactId: uuid(),
      name: "savings-goal-card",
      metadata: { type: "generative-ui", component: "SavingsGoalCard" },
      parts: [
        {
          kind: "data",
          data: {
            goalName: name,
            targetAmount: target,
            currentAmount: Math.round(target * 0.08),
            currency: "GBP",
            plans: weeklyOptions.map((weekly, i) => ({
              weekly,
              weeks: weeksTo[i],
              etaLabel: `${weeksTo[i]} weeks`,
            })),
            contextId,
          },
        },
      ],
    };

    return {
      result: { goalName: name, targetAmount: target, linkupResults },
      artifacts: [artifact, evidenceArtifact(contextId, linkupResults)],
      reply: `I've set up a savings goal for **${name}** with a target of ${GBP(
        target
      )}. LinkUp has attached supporting savings guidance below.`,
    };
  },
};

const budgetIntent: Intent = {
  toolCallName: "analyze_spending",
  run: async (_text, contextId) => {
    const categories = [
      { name: "Rent", value: 450 },
      { name: "Food", value: 160 },
      { name: "Transport", value: 45 },
      { name: "Subscriptions", value: 28 },
      { name: "Going out", value: 95 },
      { name: "Other", value: 60 },
    ];
    const income = 950;
    const spend = categories.reduce((a, c) => a + c.value, 0);
    const linkupResults = await searchLinkUp("student budget spending categories UK");

    const artifact: Artifact = {
      artifactId: uuid(),
      name: "budget-breakdown",
      metadata: { type: "generative-ui", component: "BudgetBreakdown" },
      parts: [
        {
          kind: "data",
          data: {
            income,
            categories,
            leftover: income - spend,
            currency: "GBP",
            contextId,
          },
        },
      ],
    };

    return {
      result: { income, spend, leftover: income - spend, linkupResults },
      artifacts: [artifact, evidenceArtifact(contextId, linkupResults)],
      reply: `Here's a LinkUp-grounded student budget snapshot. You have roughly ${GBP(
        income - spend
      )} left after essentials.`,
    };
  },
};

const investIntent: Intent = {
  toolCallName: "suggest_investments",
  run: async (text, contextId) => {
    const lower = text.toLowerCase();
    let risk: "low" | "medium" | "high" = "medium";
    if (lower.includes("low") || lower.includes("safe") || lower.includes("cautious")) risk = "low";
    if (lower.includes("high") || lower.includes("aggressive") || lower.includes("risky")) risk = "high";

    const options = {
      low: [
        { name: "Cash ISA", allocation: 70, blurb: "Tax-free interest, FSCS protected, easy access." },
        { name: "Government Bonds Fund", allocation: 30, blurb: "Low volatility, steady returns." },
      ],
      medium: [
        { name: "Stocks and Shares ISA - Global Index Fund", allocation: 60, blurb: "Broad diversification." },
        { name: "Cash ISA", allocation: 25, blurb: "Emergency buffer that still earns interest." },
        { name: "Bonds Fund", allocation: 15, blurb: "Smooths out market dips." },
      ],
      high: [
        { name: "Stocks and Shares ISA - Global Index Fund", allocation: 70, blurb: "Core long-term growth engine." },
        { name: "Thematic/Sector ETF", allocation: 20, blurb: "Higher growth potential, higher swings." },
        { name: "Cash ISA", allocation: 10, blurb: "Small buffer for opportunities/emergencies." },
      ],
    }[risk];
    const linkupResults = await searchLinkUp(`${risk} risk ISA investing student UK`);

    const artifact: Artifact = {
      artifactId: uuid(),
      name: "investment-suggestion",
      metadata: { type: "generative-ui", component: "InvestmentSuggestion" },
      parts: [
        {
          kind: "data",
          data: {
            risk,
            options,
            disclaimer:
              "This is general educational information, not financial advice. Consider your own circumstances.",
            contextId,
          },
        },
      ],
    };

    return {
      result: { risk, options, linkupResults },
      artifacts: [artifact, evidenceArtifact(contextId, linkupResults)],
      reply: `Based on a **${risk}-risk** preference, here's a sample ISA allocation with LinkUp evidence attached.`,
    };
  },
};

const roundupIntent: Intent = {
  toolCallName: "simulate_roundups",
  run: async (_text, contextId) => {
    const transactions = [
      { merchant: "Costa Coffee", amount: 3.45 },
      { merchant: "Tesco Express", amount: 7.8 },
      { merchant: "Spotify", amount: 5.99 },
      { merchant: "Uber", amount: 6.2 },
      { merchant: "Pret", amount: 4.1 },
      { merchant: "ASOS", amount: 22.5 },
      { merchant: "Gym", amount: 15.0 },
    ];
    const roundups = transactions.map((t) => ({
      ...t,
      roundup: Math.round((Math.ceil(t.amount) - t.amount) * 100) / 100,
    }));
    const weeklyTotal = roundups.reduce((a, t) => a + t.roundup, 0);
    const yearlyProjection = weeklyTotal * 52;
    const linkupResults = await searchLinkUp("spare change roundup savings app");

    const artifact: Artifact = {
      artifactId: uuid(),
      name: "roundup-tracker",
      metadata: { type: "generative-ui", component: "RoundupTracker" },
      parts: [
        {
          kind: "data",
          data: {
            transactions: roundups,
            weeklyTotal,
            yearlyProjection,
            currency: "GBP",
            contextId,
          },
        },
      ],
    };

    return {
      result: { weeklyTotal, yearlyProjection, linkupResults },
      artifacts: [artifact, evidenceArtifact(contextId, linkupResults)],
      reply: `Round-ups from a sample week add up to **${GBP(weeklyTotal)}**, projected to **${GBP(
        yearlyProjection
      )}/year** if automated.`,
    };
  },
};

const helpIntent: Intent = {
  toolCallName: "list_capabilities",
  run: async (_text, contextId) => {
    const artifact: Artifact = {
      artifactId: uuid(),
      name: "quick-actions",
      metadata: { type: "generative-ui", component: "QuickActions" },
      parts: [
        {
          kind: "data",
          data: {
            actions: [
              { label: "Show my budget breakdown", prompt: "Show me a breakdown of my monthly budget" },
              { label: "Save GBP 300 for a laptop", prompt: "I want to save GBP 300 for a new laptop" },
              { label: "Suggest a low-risk ISA", prompt: "Suggest a low risk investment for my ISA" },
              { label: "Track spare-change round-ups", prompt: "Show me my round-up savings this week" },
            ],
            contextId,
          },
        },
      ],
    };

    return {
      result: { ok: true, integrations: ["CopilotKit", "AG-UI", "A2UI", "LinkUp"] },
      artifacts: [artifact],
      reply:
        "Hi, I'm **UniSave**. I can break down a student budget, set savings goals, suggest ISA allocations, and track round-ups. This demo exposes the same agent through A2A, A2UI artifacts, AG-UI events, CopilotKit actions, and LinkUp retrieval.",
    };
  },
};

function classify(text: string): Intent {
  const lower = text.toLowerCase();
  if (/(save|saving|goal|laptop|trip|holiday|fund)/.test(lower) && /(gbp|pound|\d)/.test(lower)) {
    return savingsGoalIntent;
  }
  if (/(budget|spend|spending|breakdown|expenses)/.test(lower)) return budgetIntent;
  if (/(invest|isa|stocks|portfolio|shares)/.test(lower)) return investIntent;
  if (/(round.?up|spare change)/.test(lower)) return roundupIntent;
  return helpIntent;
}

export async function handleMessage(userMessage: A2AMessage): Promise<Task> {
  const text = userMessage.parts
    .filter((p) => p.kind === "text")
    .map((p) => (p as { kind: "text"; text: string }).text)
    .join(" ");

  const intent = classify(text || "help");
  const { result, artifacts, reply } = await intent.run(text, userMessage.contextId);
  const toolCallId = uuid();

  const toolCallMessage: A2AMessage = {
    messageId: uuid(),
    role: "agent",
    contextId: userMessage.contextId,
    parts: [{ kind: "data", data: { text } }],
    metadata: {
      type: "tool-call",
      toolCallId,
      toolCallName: intent.toolCallName,
    },
  };

  const toolResultMessage: A2AMessage = {
    messageId: uuid(),
    role: "agent",
    contextId: userMessage.contextId,
    parts: [{ kind: "data", data: result }],
    metadata: {
      type: "tool-call-result",
      toolCallId,
      toolCallName: intent.toolCallName,
    },
  };

  const replyMessage: A2AMessage = {
    messageId: uuid(),
    role: "agent",
    contextId: userMessage.contextId,
    parts: [{ kind: "text", text: reply }],
  };

  return {
    id: uuid(),
    contextId: userMessage.contextId,
    status: { state: "completed" },
    history: [userMessage, toolCallMessage, toolResultMessage, replyMessage],
    artifacts,
  };
}
