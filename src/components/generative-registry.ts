import SavingsGoalCard from "./generative/SavingsGoalCard";
import BudgetBreakdown from "./generative/BudgetBreakdown";
import InvestmentSuggestion from "./generative/InvestmentSuggestion";
import RoundupTracker from "./generative/RoundupTracker";
import QuickActions from "./generative/QuickActions";
import LinkUpEvidence from "./generative/LinkUpEvidence";

/**
 * A2UI-style component registry: the agent sends back `metadata.component`
 * naming one of these keys, and the client renders the corresponding
 * generative UI component with the artifact's DataPart as props.
 */
export const GENERATIVE_COMPONENTS = {
  SavingsGoalCard,
  BudgetBreakdown,
  InvestmentSuggestion,
  RoundupTracker,
  QuickActions,
  LinkUpEvidence,
} as const;

export type GenerativeComponentName = keyof typeof GENERATIVE_COMPONENTS;
