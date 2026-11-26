// lib/types.ts

export type TransactionRisk = 'critical' | 'high' | 'medium' | 'low';
export type LeakType = 'forgotten_trial' | 'price_hike' | 'duplicate' | 'zombie_sub' | 'dark_pattern' | 'recurring_fee';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category?: string;
}

export interface LeakItem {
  id: string;
  merchant: string;
  leakType: LeakType;
  risk: TransactionRisk;
  monthlyAmount: number;
  yearlyAmount: number;
  transactions: Transaction[];
  firstSeen: string;
  lastSeen: string;
  priceHistory?: { date: string; amount: number }[];
  priceHikePercent?: number;
  isDuplicate?: boolean;
  duplicateOf?: string;
  cancelUrl?: string;
  cancelDifficulty?: 'easy' | 'medium' | 'hard' | 'very_hard';
  refundEligible?: boolean;
  summary: string;
  agentNotes: string;
}

export interface AnalysisResult {
  totalLeaked: number;
  potentialSavings: number;
  leaks: LeakItem[];
  totalTransactions: number;
  analysisDate: string;
  topRiskMerchants: string[];
}

export interface AgentStep {
  step: 'parsing' | 'detecting' | 'investigating' | 'generating' | 'done';
  message: string;
  progress: number;
}
