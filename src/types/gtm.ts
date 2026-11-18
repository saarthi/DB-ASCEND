export type WorkspaceTab = 'command' | 'two-degree' | 'executive' | 'admin';

export type SignalStrength = 'Strong' | 'Average' | 'Weak';
export type SentimentLevel = 'Bullish' | 'Neutral' | 'Cautious';

export type MeddpiccKey =
  | 'Metrics'
  | 'Economic Buyer'
  | 'Decision Criteria'
  | 'Decision Process'
  | 'Identify Pain'
  | 'Champion'
  | 'Competition';

export type PillarStatus = 'Verified' | 'Partial' | 'Missing';

export interface MeddpiccPillar {
  key: MeddpiccKey;
  status: PillarStatus;
  evidence: string;
  lastUpdated: string;
}

export interface Stakeholder {
  id: string;
  name: string;
  title: string;
  role: 'Economic Buyer' | 'Champion' | 'Technical Buyer' | 'End User' | 'Blocker';
  influence: 'High' | 'Medium' | 'Low';
  sentiment: 'Supportive' | 'Neutral' | 'Skeptical';
  lastTouch: string;
}

export interface UseCase {
  id: string;
  name: string;
  category: string;
  potentialArr: number; // in thousands USD ($K)
  propensity: number; // 0 to 100
  stage: 'Discovery' | 'Validation' | 'Proposal' | 'Executive Review' | 'Disqualified';
  summary: string;
}

export interface SignalNote {
  id: string;
  accountId: string;
  source: 'Call Notes' | 'In-Person Meeting' | 'Email Thread' | 'CRM Update';
  rawText: string;
  qualityScore: number; // 0 to 100
  valueVerdict: 'High Value' | 'Needs Context' | 'Low Signal';
  detectedPillars: MeddpiccKey[];
  enhancedSummary: string;
  approvalStatus: 'Pending HITL' | 'Approved' | 'Dismissed';
  timestamp: string;
}

export interface Account {
  id: string;
  name: string;
  ticker: string;
  territoryId: string;
  databookScore: number; // e.g., 4.1, 3.1, 3.0, 2.4, 1.5
  caseForChange: SignalStrength;
  mgmtIntent: SignalStrength;
  invSentiment: SentimentLevel;
  budgetTiming: 'Active Q4' | 'Neutral' | 'Frozen';
  baselineArr: number; // without Databook ($K)
  projectedArr: number; // with Databook ($K)
  status: 'Active Focus' | 'Expansion Ready' | 'Disqualify Recommended' | 'Nurturing';
  strategicSummary: string;
  stakeholders: Stakeholder[];
  useCases: UseCase[];
  meddpicc: MeddpiccPillar[];
}

export interface Territory {
  id: string;
  name: string;
  region: string;
  defaultRepName: string;
  quarterlyQuotaArr: number; // $K
}

export type WhatIfLever =
  | 'Multi-Year Use Case Stack'
  | 'Executive Alignment'
  | 'Disqualify & Reallocate';

export interface MaximizeRevenueResult {
  accountId: string;
  lever: WhatIfLever;
  baselineArr: number;
  maximizedArr: number;
  arrDelta: number;
  winRateBefore: number;
  winRateAfter: number;
  hoursReallocated: number;
  actionRoute: Array<{
    step: number;
    title: string;
    owner: string;
    impactLabel: string;
  }>;
  generatedTodos: TodoItem[];
}

export interface TodoItem {
  id: string;
  accountId: string;
  accountName: string;
  title: string;
  rationale: string;
  horizon: 'Today' | 'This Week';
  impactArr: number; // $K
  priority: 'Critical' | 'High' | 'Standard';
  source: 'MEDDPICC' | 'Maximize Revenue' | '2-Degree Bridge' | 'Exec Check-In';
  completed: boolean;
}

export interface TwoDegreeBridge {
  id: string;
  anchorAccountId: string;
  partnerAccountId: string;
  synergyScore: number; // 0 to 100
  jointUseCase: string;
  bridgeThesis: string;
  jointArrUpside: number; // $K
  revenueShareEstimate: number; // $K
  recommendedIntro: string;
  queued: boolean;
}

export interface ExecutiveCheckIn {
  id: string;
  accountId: string;
  accountName: string;
  execPersona: 'CRO' | 'CEO' | 'CPO';
  execName: string;
  repOwner: string;
  daysSinceExecTouch: number;
  meetingContext: string;
  execEmailSignal: string;
  personalizedExecSummary: string;
  crmLoopStatus: 'Silent Gap' | 'Active Loop' | 'Rep Nudged' | 'Closed Loop';
  sources: Array<'In-Person' | 'Email' | 'CRM' | 'Call Notes'>;
  dateLabel: string;
  interventionImpactArr: number; // $K
  agentDraftAction: string;
  agentDraftEmailSubject: string;
  agentDraftBody: string;
  hitlStatus: 'Pending HITL' | 'Dispatched' | 'Dismissed';
}

export interface RepSpendRecord {
  id: string;
  repName: string;
  territoryName: string;
  plansGenerated: number;
  tokensUsedM: number; // Millions
  tokenCostUsd: number;
  pipelineInfluencedK: number; // $K
  activeModel: string;
  poolingMode: 'Shared Enterprise Pool' | 'Dedicated High-Reasoning' | 'Cost-Optimized Burst';
}

export interface ModelRoutingOption {
  id: string;
  label: string;
  provider: string;
  taskFit: string;
  costPer1MTokens: number;
  avgLatencySec: number;
  embeddingGroundingScore: number; // 0-100
}
