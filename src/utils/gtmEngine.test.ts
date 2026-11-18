import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPersonalizedExecCrm,
  computeMeddpiccHealth,
  computePortfolioImpact,
  computeRepSpendMetrics,
  computeTwoDegreeBridges,
  evaluateSignalQuality,
  rankAccountsByPriority,
  scanExecEmailForSilentLoops,
  simulateAllStrategyBranches,
  simulateRevenueMaximization,
} from './gtmEngine';
import {
  DISCOVERED_EXEC_EMAIL_CHECKINS,
  INITIAL_ACCOUNTS,
  INITIAL_BRIDGES,
  INITIAL_EXEC_CHECKINS,
  INITIAL_REP_SPEND,
} from '../data/seedData';

test('computeMeddpiccHealth flags Alphabet for early disqualification and keeps Docusign healthy', () => {
  const docusign = INITIAL_ACCOUNTS.find((a) => a.id === 'acc-docusign')!;
  const alphabet = INITIAL_ACCOUNTS.find((a) => a.id === 'acc-alphabet')!;

  const docuHealth = computeMeddpiccHealth(docusign);
  const alphaHealth = computeMeddpiccHealth(alphabet);

  assert.equal(docuHealth.disqualifyRecommended, false);
  assert.ok(docuHealth.completionPct >= 65);
  assert.equal(alphaHealth.disqualifyRecommended, true);
  assert.ok(alphaHealth.disqualifyReason && alphaHealth.disqualifyReason.length > 10);
});

test('rankAccountsByPriority orders accounts descending by Databook score', () => {
  const ranked = rankAccountsByPriority(INITIAL_ACCOUNTS.filter((a) => a.territoryId === 'terr-west'));
  assert.equal(ranked[0].name, 'Docusign');
  assert.equal(ranked[ranked.length - 1].name, 'Alphabet');
});

test('simulateRevenueMaximization returns positive uplift and actionable To-Dos for each lever', () => {
  const docusign = INITIAL_ACCOUNTS.find((a) => a.id === 'acc-docusign')!;
  const stackSim = simulateRevenueMaximization(docusign, 'Multi-Year Use Case Stack');
  assert.ok(stackSim.arrDelta > 0);
  assert.ok(stackSim.winRateAfter > stackSim.winRateBefore);
  assert.ok(stackSim.generatedTodos.length >= 2);

  const alphabet = INITIAL_ACCOUNTS.find((a) => a.id === 'acc-alphabet')!;
  const disqSim = simulateRevenueMaximization(alphabet, 'Disqualify & Reallocate');
  assert.ok(disqSim.hoursReallocated >= 10);
  assert.equal(disqSim.generatedTodos[0].horizon, 'Today');
});

test('simulateAllStrategyBranches generates 3 branches and recommends disqualification for Alphabet', () => {
  const docusign = INITIAL_ACCOUNTS.find((a) => a.id === 'acc-docusign')!;
  const alphabet = INITIAL_ACCOUNTS.find((a) => a.id === 'acc-alphabet')!;

  const docuComparison = simulateAllStrategyBranches(docusign);
  assert.equal(docuComparison.branches.length, 3);
  assert.notEqual(docuComparison.recommendedLever, 'Disqualify & Reallocate');

  const alphaComparison = simulateAllStrategyBranches(alphabet);
  assert.equal(alphaComparison.branches.length, 3);
  assert.equal(alphaComparison.recommendedLever, 'Disqualify & Reallocate');
});

test('evaluateSignalQuality distinguishes high-value MEDDPICC notes from vague noise', () => {
  const richSignal = evaluateSignalQuality(
    'Met with CFO and VP Legal in person. Confirmed $420K ARR pain around manual contract risk and Q4 board approval deadline.',
    'acc-docusign',
    'Docusign',
    'In-Person Meeting'
  );
  assert.equal(richSignal.valueVerdict, 'High Value');
  assert.ok(richSignal.detectedPillars.includes('Economic Buyer'));
  assert.ok(richSignal.detectedPillars.includes('Metrics'));

  const weakSignal = evaluateSignalQuality(
    'Had a quick coffee chat, said hi.',
    'acc-alphabet',
    'Alphabet',
    'Call Notes'
  );
  assert.equal(weakSignal.valueVerdict, 'Low Signal');
});

test('computeTwoDegreeBridges returns Docusign x Meta bridge first or high ranked', () => {
  const bridges = computeTwoDegreeBridges('acc-docusign', INITIAL_BRIDGES);
  assert.ok(bridges.length >= 2);
  assert.ok(bridges.some((b) => b.partnerAccountId === 'acc-meta' || b.anchorAccountId === 'acc-meta'));
});

test('computePortfolioImpact and computeRepSpendMetrics calculate consistent ARR lift and Cost < Revenue ROI', () => {
  const westAccounts = INITIAL_ACCOUNTS.filter((a) => a.territoryId === 'terr-west');
  const portfolio = computePortfolioImpact(westAccounts);
  assert.ok(portfolio.withDatabookTotalArr > portfolio.baselineTotalArr);
  assert.ok(portfolio.liftPct > 0);

  const spend = computeRepSpendMetrics(INITIAL_REP_SPEND);
  assert.ok(spend.roiMultiple > 100);
  assert.ok(spend.totalCostUsd > 0);
});

test('buildPersonalizedExecCrm prioritizes Silent Gaps and filters by Exec Persona', () => {
  const ceoView = buildPersonalizedExecCrm(INITIAL_EXEC_CHECKINS, 'CEO');
  assert.equal(ceoView.items.length, 1);
  assert.equal(ceoView.items[0].accountName, 'Amazon');
  assert.equal(ceoView.silentGapCount, 1);

  const allView = buildPersonalizedExecCrm(INITIAL_EXEC_CHECKINS, 'ALL');
  assert.equal(allView.items[0].crmLoopStatus, 'Silent Gap');

  const newlyScanned = scanExecEmailForSilentLoops(
    INITIAL_EXEC_CHECKINS,
    DISCOVERED_EXEC_EMAIL_CHECKINS
  );
  assert.equal(newlyScanned.length, 2);
  const afterScanCeo = buildPersonalizedExecCrm(
    [...INITIAL_EXEC_CHECKINS, ...newlyScanned],
    'CEO'
  );
  assert.equal(afterScanCeo.silentGapCount, 2);
});
