export interface LinkUpResult {
  title: string;
  url: string;
  snippet: string;
  source: "linkup" | "demo";
}

const DEMO_RESULTS: Record<string, LinkUpResult[]> = {
  isa: [
    {
      title: "Student ISA basics",
      url: "https://www.gov.uk/individual-savings-accounts",
      snippet: "ISAs can shelter eligible savings or investments from UK tax, subject to the annual allowance.",
      source: "demo",
    },
    {
      title: "Low-risk money buffer",
      url: "https://www.moneyhelper.org.uk/en/savings/types-of-savings/savings-accounts",
      snippet: "Cash savings are useful for short-term goals and emergency funds before taking market risk.",
      source: "demo",
    },
  ],
  budget: [
    {
      title: "Student budgeting checklist",
      url: "https://www.moneyhelper.org.uk/en/everyday-money/budgeting/beginners-guide-to-managing-your-money",
      snippet: "Split income into essentials, flexible spending, savings, and a small buffer for irregular costs.",
      source: "demo",
    },
  ],
  savings: [
    {
      title: "Savings goal planning",
      url: "https://www.moneyhelper.org.uk/en/savings/how-to-save/how-to-set-a-savings-goal",
      snippet: "Clear targets and automatic contributions make short-term savings goals easier to maintain.",
      source: "demo",
    },
  ],
};

function fallbackResults(query: string): LinkUpResult[] {
  const lower = query.toLowerCase();
  if (lower.includes("isa") || lower.includes("invest")) return DEMO_RESULTS.isa;
  if (lower.includes("budget") || lower.includes("spend")) return DEMO_RESULTS.budget;
  return DEMO_RESULTS.savings;
}

function normalizeLinkUpResult(value: unknown): LinkUpResult | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const title = String(item.title ?? item.name ?? item.url ?? "LinkUp result");
  const url = String(item.url ?? item.link ?? "");
  const snippet = String(item.snippet ?? item.description ?? item.content ?? "");
  if (!url && !snippet) return null;
  return { title, url, snippet, source: "linkup" };
}

export async function searchLinkUp(query: string): Promise<LinkUpResult[]> {
  const apiKey = process.env.LINKUP_API_KEY;
  const endpoint = process.env.LINKUP_API_URL ?? "https://api.linkup.so/v1/search";

  if (!apiKey) return fallbackResults(query);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ q: query, query, depth: "standard", outputType: "searchResults" }),
    });

    if (!response.ok) return fallbackResults(query);

    const data = (await response.json()) as Record<string, unknown>;
    const rawResults = data.results ?? data.items ?? data.data ?? [];
    if (!Array.isArray(rawResults)) return fallbackResults(query);

    const results = rawResults.map(normalizeLinkUpResult).filter((item): item is LinkUpResult => Boolean(item));
    return results.length ? results.slice(0, 3) : fallbackResults(query);
  } catch {
    return fallbackResults(query);
  }
}
