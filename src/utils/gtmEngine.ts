import {
  Account,
  ExecutiveCheckIn,
  MeddpiccKey,
  MaximizeRevenueResult,
  RepSpendRecord,
  SignalNote,
  TodoItem,
  TwoDegreeBridge,
  WhatIfLever,
} from '../types/gtm';

export interface MeddpiccHealthSummary {
  verifiedCount: number;
  partialCount: number;
  missingCount: number;
  completionPct: number;
  disqualifyRecommended: boolean;
  disqualifyReason: string | null;
  missingPillars: MeddpiccKey[];
}

export function computeMeddpiccHealth(account: Account): MeddpiccHealthSummary {
  const verifiedCount = account.meddpicc.filter((p) => p.status === 'Verified').length;
  const partialCount = account.meddpicc.filter((p) => p.status === 'Partial').length;
  const missingPillars = account.meddpicc
    .filter((p) => p.status === 'Missing')
    .map((p) => p.key);
  const missingCount = missingPillars.length;

  const weighted = verifiedCount * 1 + partialCount * 0.45;
  const completionPct = Math.round((weighted / Math.max(account.meddpicc.length, 1)) * 100);

  const hasWeakDrivers =
    account.caseForChange === 'Weak' && account.mgmtIntent === 'Weak';
  const missingCoreBuyers =
    missingPillars.includes('Economic Buyer') && missingPillars.includes('Champion');

  const disqualifyRecommended =
    account.databookScore < 2.0 || (hasWeakDrivers && missingCoreBuyers);

  let disqualifyReason: string | null = null;
  if (disqualifyRecommended) {
    if (hasWeakDrivers) {
      disqualifyReason =
        'Weak Case for Change and Weak Mgmt. Intent with unverified Economic Buyer. Disqualify early to protect rep capacity.';
    } else {
      disqualifyReason =
        'Databook propensity below 2.0 threshold and core MEDDPICC pillars missing. Recommend automated nurture.';
    }
  }

  return {
    verifiedCount,
    partialCount,
    missingCount,
    completionPct,
    disqualifyRecommended,
    disqualifyReason,
    missingPillars,
  };
}

export function rankAccountsByPriority(accounts: Account[]): Account[] {
  return [...accounts].sort((a, b) => {
    if (b.databookScore !== a.databookScore) {
      return b.databookScore - a.databookScore;
    }
    return b.projectedArr - a.projectedArr;
  });
}

export function simulateRevenueMaximization(
  account: Account,
  lever: WhatIfLever
): MaximizeRevenueResult {
  const health = computeMeddpiccHealth(account);
  const baseWinRate = Math.min(82, Math.max(14, Math.round(account.databookScore * 16 + health.completionPct * 0.18)));
  const topUseCase = [...account.useCases].sort((a, b) => b.propensity - a.propensity)[0];
  const secondaryUseCase = [...account.useCases].sort((a, b) => b.propensity - a.propensity)[1];

  const primaryBuyer =
    account.stakeholders.find((s) => s.role === 'Economic Buyer') ??
    account.stakeholders[0];
  const champion =
    account.stakeholders.find((s) => s.role === 'Champion') ??
    account.stakeholders[0];

  if (lever === 'Disqualify & Reallocate') {
    const hoursSaved = account.databookScore < 2.2 ? 18 : 10;
    const arrReallocated = Math.round(hoursSaved * 14); // $14K pipeline yield per reclaimed selling hour
    return {
      accountId: account.id,
      lever,
      baselineArr: account.baselineArr,
      maximizedArr: account.baselineArr + arrReallocated,
      arrDelta: arrReallocated,
      winRateBefore: baseWinRate,
      winRateAfter: Math.min(88, baseWinRate + 12),
      hoursReallocated: hoursSaved,
      actionRoute: [
        {
          step: 1,
          title: `Pause active pursuit on ${account.name} (${account.databookScore.toFixed(1)} score)`,
          owner: 'Account Executive',
          impactLabel: `+${hoursSaved} hrs reclaimed`,
        },
        {
          step: 2,
          title: 'Shift account to automated quarterly trigger watch',
          owner: 'Sales Ops Agent',
          impactLabel: 'Zero manual touch',
        },
        {
          step: 3,
          title: 'Reinvest capacity into top 4.0+ propensity multi-use-case deal',
          owner: 'Account Executive',
          impactLabel: `+$${arrReallocated}K pipeline yield`,
        },
      ],
      generatedTodos: [
        {
          id: `todo-sim-${account.id}-disq`,
          accountId: account.id,
          accountName: account.name,
          title: `Archive low-fit pursuit at ${account.name} and reallocate ${hoursSaved}h to Docusign expansion`,
          rationale: health.disqualifyReason ?? 'Low MEDDPICC velocity compared to territory top quartile.',
          horizon: 'Today',
          impactArr: arrReallocated,
          priority: 'High',
          source: 'Maximize Revenue',
          completed: false,
        },
      ],
    };
  }

  if (lever === 'Executive Alignment') {
    const uplift = Math.round(account.projectedArr * 0.24 + (topUseCase?.potentialArr ?? 120) * 0.35);
    const maximizedArr = account.baselineArr + uplift;
    return {
      accountId: account.id,
      lever,
      baselineArr: account.baselineArr,
      maximizedArr,
      arrDelta: uplift,
      winRateBefore: baseWinRate,
      winRateAfter: Math.min(91, baseWinRate + 19),
      hoursReallocated: 0,
      actionRoute: [
        {
          step: 1,
          title: `Brief CRO ahead of check-in with ${primaryBuyer?.name ?? 'Economic Buyer'}`,
          owner: 'Executive Agent',
          impactLabel: 'Unlocks Economic Buyer',
        },
        {
          step: 2,
          title: `Anchor ROI memo on "${topUseCase?.name ?? 'Core Platform'}" metrics`,
          owner: champion?.name ?? 'Champion',
          impactLabel: `+19% win probability`,
        },
        {
          step: 3,
          title: 'Lock Decision Process sign-off timeline before quarter close',
          owner: 'Account Executive',
          impactLabel: `+$${uplift}K ARR`,
        },
      ],
      generatedTodos: [
        {
          id: `todo-sim-${account.id}-exec-1`,
          accountId: account.id,
          accountName: account.name,
          title: `Send 3-bullet executive alignment brief for ${primaryBuyer?.name ?? account.name} check-in`,
          rationale: `Closes ${health.missingPillars[0] ?? 'Decision Process'} gap with direct C-suite sponsor.`,
          horizon: 'Today',
          impactArr: uplift,
          priority: 'Critical',
          source: 'Maximize Revenue',
          completed: false,
        },
        {
          id: `todo-sim-${account.id}-exec-2`,
          accountId: account.id,
          accountName: account.name,
          title: `Confirm co-authored value case with ${champion?.name ?? 'Champion'}`,
          rationale: 'Validates quantified Metrics pillar before procurement review.',
          horizon: 'This Week',
          impactArr: Math.round(uplift * 0.45),
          priority: 'High',
          source: 'Maximize Revenue',
          completed: false,
        },
      ],
    };
  }

  // Default: Multi-Year Use Case Stack
  const stackValue =
    (topUseCase?.potentialArr ?? 180) + (secondaryUseCase?.potentialArr ?? 110);
  const uplift = Math.round(stackValue * 0.65);
  const maximizedArr = account.baselineArr + uplift;
  return {
    accountId: account.id,
    lever,
    baselineArr: account.baselineArr,
    maximizedArr,
    arrDelta: uplift,
    winRateBefore: baseWinRate,
    winRateAfter: Math.min(89, baseWinRate + 14),
    hoursReallocated: 0,
    actionRoute: [
      {
        step: 1,
        title: `Bundle "${topUseCase?.name ?? 'Primary Use Case'}" + "${secondaryUseCase?.name ?? 'Expansion Module'}"`,
        owner: 'Account Executive',
        impactLabel: `+$${uplift}K multi-year ACV`,
      },
      {
        step: 2,
        title: `Resolve ${health.missingPillars[0] ?? 'Decision Criteria'} with ${champion?.name ?? 'Champion'}`,
        owner: 'Sales Engineer',
        impactLabel: '+14% win rate',
      },
      {
        step: 3,
        title: 'Attach 2-Degree ecosystem value share clause for Q1 expansion',
        owner: 'Deal Desk',
        impactLabel: 'Locks 36-mo retention',
      },
    ],
    generatedTodos: [
      {
        id: `todo-sim-${account.id}-stack-1`,
        accountId: account.id,
        accountName: account.name,
        title: `Present bundled "${topUseCase?.name ?? 'Core'}" + "${secondaryUseCase?.name ?? 'Add-on'}" roadmap to ${champion?.name ?? 'Champion'}`,
        rationale: `Captures +$${uplift}K expansion upside in a single procurement cycle.`,
        horizon: 'Today',
        impactArr: uplift,
        priority: 'Critical',
        source: 'Maximize Revenue',
        completed: false,
      },
      {
        id: `todo-sim-${account.id}-stack-2`,
        accountId: account.id,
        accountName: account.name,
        title: `Document quantified ROI benchmark for ${account.name} ${health.missingPillars[0] ?? 'Metrics'}`,
        rationale: 'Elevates MEDDPICC completion above 85% gate.',
        horizon: 'This Week',
        impactArr: Math.round(uplift * 0.4),
        priority: 'High',
        source: 'Maximize Revenue',
        completed: false,
      },
    ],
  };
}

export interface StrategyBranchesComparison {
  accountId: string;
  recommendedLever: WhatIfLever;
  branches: MaximizeRevenueResult[];
}

export function simulateAllStrategyBranches(
  account: Account
): StrategyBranchesComparison {
  const levers: WhatIfLever[] = [
    'Multi-Year Use Case Stack',
    'Executive Alignment',
    'Disqualify & Reallocate',
  ];
  const branches = levers.map((lever) =>
    simulateRevenueMaximization(account, lever)
  );
  const health = computeMeddpiccHealth(account);

  let recommendedLever: WhatIfLever;
  if (health.disqualifyRecommended) {
    recommendedLever = 'Disqualify & Reallocate';
  } else {
    const best = [...branches].sort((a, b) => b.arrDelta - a.arrDelta)[0];
    recommendedLever = best.lever;
  }

  return {
    accountId: account.id,
    recommendedLever,
    branches,
  };
}

export function evaluateSignalQuality(
  rawText: string,
  accountId: string,
  accountName: string,
  source: SignalNote['source']
): SignalNote {
  const normalized = rawText.toLowerCase();
  const detectedPillars: MeddpiccKey[] = [];

  if (/\$|roi|cost|revenue|margin|percent|%|\bsave\b|\bar[r]\b/.test(normalized)) {
    detectedPillars.push('Metrics');
  }
  if (/cfo|cro|ceo|vp|svp|evp|budget|sign-off|exec|board/.test(normalized)) {
    detectedPillars.push('Economic Buyer');
  }
  if (/criteria|security|soc2|latency|integration|benchmark|architecture/.test(normalized)) {
    detectedPillars.push('Decision Criteria');
  }
  if (/legal|procurement|timeline|q4|q1|date|approval|review/.test(normalized)) {
    detectedPillars.push('Decision Process');
  }
  if (/pain|bottleneck|manual|churn|delay|risk|fragmented|slow/.test(normalized)) {
    detectedPillars.push('Identify Pain');
  }
  if (/champion|sponsor|advocate|internal|pushed|introduced/.test(normalized)) {
    detectedPillars.push('Champion');
  }
  if (/competitor|incumbent|build vs buy|internal tool|alternative/.test(normalized)) {
    detectedPillars.push('Competition');
  }

  const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;
  const rawScore = Math.min(
    98,
    Math.max(
      18,
      detectedPillars.length * 18 + Math.min(30, wordCount * 1.4) + (source === 'In-Person Meeting' ? 10 : 0)
    )
  );
  const qualityScore = Math.round(rawScore);

  const valueVerdict: SignalNote['valueVerdict'] =
    qualityScore >= 68 ? 'High Value' : qualityScore >= 42 ? 'Needs Context' : 'Low Signal';

  const pillarLabel =
    detectedPillars.length > 0 ? detectedPillars.join(', ') : 'General Context (No MEDDPICC match)';

  const enhancedSummary =
    valueVerdict === 'High Value'
      ? `[Verified ${accountName} Signal] Extracted ${pillarLabel}. Recommended CRM update: elevate ${detectedPillars[0] ?? 'Metrics'} to Verified and trigger next-step buyer alignment.`
      : valueVerdict === 'Needs Context'
      ? `[Partial ${accountName} Signal] Captured ${pillarLabel}, but lacks Economic Buyer sign-off date or quantified dollar impact. Auto-prompt rep for missing MEDDPICC fields.`
      : `[Low Signal Filtered] Note lacks concrete MEDDPICC proof points (${wordCount} words). Excluded from executive briefing to prevent CRM noise.`;

  return {
    id: `sig-${Date.now()}`,
    accountId,
    source,
    rawText: rawText.trim(),
    qualityScore,
    valueVerdict,
    detectedPillars,
    enhancedSummary,
    approvalStatus: 'Pending HITL',
    timestamp: 'Just now',
  };
}

export function computeTwoDegreeBridges(
  anchorAccountId: string,
  bridges: TwoDegreeBridge[]
): TwoDegreeBridge[] {
  return bridges
    .filter(
      (b) =>
        b.anchorAccountId === anchorAccountId || b.partnerAccountId === anchorAccountId
    )
    .sort((a, b) => b.synergyScore - a.synergyScore);
}

export interface PortfolioImpactMetrics {
  baselineTotalArr: number;
  withDatabookTotalArr: number;
  arrLift: number;
  liftPct: number;
  disqualifiedHoursSaved: number;
  plansGenerated: number;
}

export function computePortfolioImpact(
  accounts: Account[],
  plansGeneratedBonus = 0
): PortfolioImpactMetrics {
  const baselineTotalArr = accounts.reduce((sum, acc) => sum + acc.baselineArr, 0);
  const withDatabookTotalArr = accounts.reduce((sum, acc) => sum + acc.projectedArr, 0);
  const arrLift = withDatabookTotalArr - baselineTotalArr;
  const liftPct =
    baselineTotalArr > 0 ? Math.round((arrLift / baselineTotalArr) * 100) : 0;

  const disqualifiedCount = accounts.filter(
    (a) => a.status === 'Disqualify Recommended' || a.status === 'Nurturing'
  ).length;
  const disqualifiedHoursSaved = disqualifiedCount * 16;

  return {
    baselineTotalArr,
    withDatabookTotalArr,
    arrLift,
    liftPct,
    disqualifiedHoursSaved,
    plansGenerated: accounts.length * 3 + plansGeneratedBonus,
  };
}

export function computeRepSpendMetrics(records: RepSpendRecord[]) {
  const totalCostUsd = records.reduce((sum, r) => sum + r.tokenCostUsd, 0);
  const totalPipelineK = records.reduce((sum, r) => sum + r.pipelineInfluencedK, 0);
  const totalPlans = records.reduce((sum, r) => sum + r.plansGenerated, 0);
  const totalTokensM = Number(
    records.reduce((sum, r) => sum + r.tokensUsedM, 0).toFixed(1)
  );
  const roiMultiple =
    totalCostUsd > 0 ? Math.round((totalPipelineK * 1000) / totalCostUsd) : 0;

  return {
    totalCostUsd,
    totalPipelineK,
    totalPlans,
    totalTokensM,
    roiMultiple,
  };
}

export interface PersonalizedExecCrmSummary {
  items: ExecutiveCheckIn[];
  silentGapCount: number;
  watchedPipelineK: number;
}

export function buildPersonalizedExecCrm(
  checkIns: ExecutiveCheckIn[],
  personaFilter: 'ALL' | 'CEO' | 'CRO' | 'CPO'
): PersonalizedExecCrmSummary {
  const scoped = checkIns.filter(
    (c) =>
      c.hitlStatus !== 'Dismissed' &&
      (personaFilter === 'ALL' || c.execPersona === personaFilter)
  );

  // Surface Silent Gaps first, then Active Loops, then Rep Nudged, then Closed Loop
  const statusRank: Record<ExecutiveCheckIn['crmLoopStatus'], number> = {
    'Silent Gap': 0,
    'Active Loop': 1,
    'Rep Nudged': 2,
    'Closed Loop': 3,
  };

  const sorted = [...scoped].sort((a, b) => {
    const rankDiff = statusRank[a.crmLoopStatus] - statusRank[b.crmLoopStatus];
    if (rankDiff !== 0) return rankDiff;
    return b.daysSinceExecTouch - a.daysSinceExecTouch;
  });

  const silentGapCount = sorted.filter(
    (c) => c.crmLoopStatus === 'Silent Gap'
  ).length;
  const watchedPipelineK = sorted.reduce(
    (sum, c) => sum + c.interventionImpactArr,
    0
  );

  return {
    items: sorted,
    silentGapCount,
    watchedPipelineK,
  };
}

export function scanExecEmailForSilentLoops(
  existing: ExecutiveCheckIn[],
  discoveredPool: ExecutiveCheckIn[]
): ExecutiveCheckIn[] {
  const existingIds = new Set(existing.map((e) => e.id));
  return discoveredPool.filter((candidate) => !existingIds.has(candidate.id));
}
