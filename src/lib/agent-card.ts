export const AGENT_CARD = {
  name: "UniSave Agent",
  description:
    "A student money assistant with A2A transport, A2UI generative components, LinkUp evidence retrieval, and CopilotKit + AG-UI adapters.",
  url: "/api/agent",
  version: "0.2.0",
  capabilities: {
    streaming: false,
    pushNotifications: false,
    extensions: ["copilotkit", "ag-ui", "a2ui", "linkup"],
  },
  endpoints: {
    a2a: "/api/agent",
    agUi: "/api/ag-ui",
    copilotKit: "/api/copilotkit",
    linkUp: "/api/linkup",
  },
  defaultInputModes: ["text"],
  defaultOutputModes: ["text", "data", "generative-ui"],
  skills: [
    {
      id: "budget-breakdown",
      name: "Budget Breakdown",
      description: "Visualise monthly income vs spending by category with LinkUp-grounded context.",
      tags: ["finance", "budgeting", "a2ui", "linkup"],
      examples: ["Show me a breakdown of my monthly budget"],
    },
    {
      id: "savings-goal",
      name: "Savings Goal Planner",
      description: "Create a savings goal and compare weekly contribution plans.",
      tags: ["finance", "savings", "a2ui"],
      examples: ["I want to save GBP 300 for a new laptop"],
    },
    {
      id: "investment-suggestion",
      name: "ISA Investment Suggestions",
      description: "Suggest a sample ISA allocation based on risk appetite and attach LinkUp evidence.",
      tags: ["finance", "investing", "linkup"],
      examples: ["Suggest a low risk investment for my ISA"],
    },
    {
      id: "roundup-tracker",
      name: "Round-up Tracker",
      description: "Simulate spare-change round-up savings from recent transactions.",
      tags: ["finance", "savings", "a2ui"],
      examples: ["Show me my round-up savings this week"],
    },
  ],
};
