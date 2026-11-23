import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleDashed,
  GitBranch,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  Account,
  MaximizeRevenueResult,
  MeddpiccKey,
  PillarStatus,
  SignalNote,
  WhatIfLever,
} from '../types/gtm';
import {
  computeMeddpiccHealth,
  evaluateSignalQuality,
  simulateAllStrategyBranches,
  simulateRevenueMaximization,
} from '../utils/gtmEngine';

interface AccountStrategyPanelProps {
  account: Account;
  signalNotes: SignalNote[];
  onCycleMeddpiccPillar: (accountId: string, pillarKey: MeddpiccKey) => void;
  onApplyMaximizeTodos: (result: MaximizeRevenueResult) => void;
  onDisqualifyAccount: (accountId: string) => void;
  onAddSignalNote: (note: SignalNote) => void;
  onResolveSignalNote: (noteId: string, status: 'Approved' | 'Dismissed') => void;
}

type PanelSection = 'whatif' | 'meddpicc' | 'signals';

export const AccountStrategyPanel: React.FC<AccountStrategyPanelProps> = ({
  account,
  signalNotes,
  onCycleMeddpiccPillar,
  onApplyMaximizeTodos,
  onDisqualifyAccount,
  onAddSignalNote,
  onResolveSignalNote,
}) => {
  const [section, setSection] = useState<PanelSection>('whatif');
  const [whatIfViewMode, setWhatIfViewMode] = useState<'single' | 'branches'>(
    'single'
  );
  const [lever, setLever] = useState<WhatIfLever>(
    account.databookScore < 2.0
      ? 'Disqualify & Reallocate'
      : 'Multi-Year Use Case Stack'
  );
  const [simResult, setSimResult] = useState<MaximizeRevenueResult | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [noteSource, setNoteSource] =
    useState<SignalNote['source']>('In-Person Meeting');

  const health = computeMeddpiccHealth(account);
  const accountSignals = signalNotes.filter((n) => n.accountId === account.id);
  const branchComparison = simulateAllStrategyBranches(account);

  // Keep simulation synced to selected account when switching accounts
  const activeSimulation =
    simResult && simResult.accountId === account.id ? simResult : null;

  const handleRunSimulation = (chosenLever: WhatIfLever = lever) => {
    const result = simulateRevenueMaximization(account, chosenLever);
    setSimResult(result);
  };

  const handleEvaluateSignal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const evaluated = evaluateSignalQuality(
      noteInput,
      account.id,
      account.name,
      noteSource
    );
    onAddSignalNote(evaluated);
    setNoteInput('');
  };

  const statusIcon = (status: PillarStatus) => {
    if (status === 'Verified') {
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />;
    }
    if (status === 'Partial') {
      return <CircleDashed className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />;
    }
    return <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />;
  };

  return (
    <aside
      aria-label={`Strategy details for ${account.name}`}
      className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
    >
      {/* Account Summary Header */}
      <div className="p-5 border-b border-slate-200">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {account.name}
              </h2>
              <span className="text-xs font-mono text-slate-400">
                {account.ticker}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
              <span>
                Score{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {account.databookScore.toFixed(1)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Case: {account.caseForChange}</span>
              <span aria-hidden="true">·</span>
              <span>Intent: {account.mgmtIntent}</span>
              <span aria-hidden="true">·</span>
              <span>{account.budgetTiming}</span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <div className="text-[11px] text-slate-500">Projected ARR</div>
            <div className="font-mono tabular-nums text-base font-semibold text-slate-900">
              ${account.projectedArr}K
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mt-3">
          {account.strategicSummary}
        </p>

        {/* Ruthless MEDDPICC Early Disqualification Banner */}
        {health.disqualifyRecommended && account.status !== 'Nurturing' && (
          <div className="mt-3.5 p-3 bg-rose-50 border border-rose-200 rounded-lg flex flex-col gap-2">
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-semibold">Early Disqualification Recommended:</span>{' '}
                {health.disqualifyReason}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onDisqualifyAccount(account.id)}
                className="px-3 py-1.5 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-md transition-colors"
              >
                Disqualify & Reallocate 16h
              </button>
            </div>
          </div>
        )}

        {account.status === 'Nurturing' && (
          <div className="mt-3 p-2.5 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-700">
            Status: <span className="font-semibold">Moved to Automated Nurture</span> · Selling capacity reallocated to high-propensity deals.
          </div>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div
        className="px-5 pt-3 border-b border-slate-200 flex items-center gap-5"
        role="tablist"
        aria-label="Account strategy views"
      >
        {(
          [
            { id: 'whatif', label: 'Revenue Optimization' },
            { id: 'meddpicc', label: `MEDDPICC (${health.completionPct}%)` },
            { id: 'signals', label: `Signal HITL (${accountSignals.filter((s) => s.approvalStatus === 'Pending HITL').length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={section === tab.id}
            onClick={() => setSection(tab.id)}
            className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap ${
              section === tab.id
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="p-5 flex-1">
        {section === 'meddpicc' && (
          <div className="space-y-4">
            {/* Use Cases */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-900">
                  Prioritized Use Cases
                </h3>
                <span className="text-[11px] text-slate-500">
                  Propensity & Stage
                </span>
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {account.useCases.map((uc) => (
                  <div key={uc.id} className="p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-semibold text-slate-900">
                        {uc.name}
                      </div>
                      <span className="font-mono tabular-nums text-xs font-semibold text-emerald-700 shrink-0">
                        +${uc.potentialArr}K
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                      <span>{uc.stage}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {uc.propensity}% fit
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{uc.category}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{uc.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive MEDDPICC Overlay */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-900">
                  MEDDPICC Qualification Overlay
                </h3>
                <span className="text-[11px] text-slate-500">
                  Click row to update status
                </span>
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {account.meddpicc.map((pillar) => (
                  <button
                    key={pillar.key}
                    type="button"
                    onClick={() => onCycleMeddpiccPillar(account.id, pillar.key)}
                    aria-label={`${pillar.key}: ${pillar.status}. Click to cycle status.`}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 transition-colors flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <div className="mt-0.5">{statusIcon(pillar.status)}</div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900">
                          {pillar.key}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {pillar.evidence}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        pillar.status === 'Verified'
                          ? 'text-emerald-700'
                          : pillar.status === 'Partial'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {pillar.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'whatif' && (
          <div className="space-y-4">
            {/* View Mode Toggle: Single Path vs 3-Branch Simulation Flow */}
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-900">
                What-If Strategy Path
              </div>
              <div
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                role="group"
                aria-label="What-If strategy view mode"
              >
                <button
                  type="button"
                  onClick={() => setWhatIfViewMode('single')}
                  aria-pressed={whatIfViewMode === 'single'}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    whatIfViewMode === 'single'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Single Path
                </button>
                <button
                  type="button"
                  onClick={() => setWhatIfViewMode('branches')}
                  aria-pressed={whatIfViewMode === 'branches'}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    whatIfViewMode === 'branches'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GitBranch className="w-3 h-3" aria-hidden="true" />
                  3-Branch Flow
                </button>
              </div>
            </div>

            {whatIfViewMode === 'single' ? (
              <>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      'Multi-Year Use Case Stack',
                      'Executive Alignment',
                      'Disqualify & Reallocate',
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setLever(opt);
                        handleRunSimulation(opt);
                      }}
                      aria-pressed={lever === opt}
                      className={`px-3 py-2 text-left text-xs font-medium rounded-lg border transition-colors ${
                        lever === opt
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleRunSimulation(lever)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Run Maximize Revenue Simulation
                </button>

                {activeSimulation && (
                  <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 space-y-3.5">
                    <div className="grid grid-cols-3 gap-3 text-center border-b border-slate-200 pb-3">
                      <div>
                        <div className="text-[11px] text-slate-500">ARR Uplift</div>
                        <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700 mt-0.5">
                          +${activeSimulation.arrDelta}K
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">Win Rate</div>
                        <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                          {activeSimulation.winRateBefore}% → {activeSimulation.winRateAfter}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500">New Target</div>
                        <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                          ${activeSimulation.maximizedArr}K
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-900 mb-2">
                        Optimal Action Route
                      </div>
                      <ol className="space-y-2">
                        {activeSimulation.actionRoute.map((step) => (
                          <li
                            key={step.step}
                            className="flex items-start justify-between gap-2 text-xs"
                          >
                            <div className="text-slate-700">
                              <span className="font-mono font-semibold text-slate-900 mr-1.5">
                                0{step.step}.
                              </span>
                              {step.title}
                            </div>
                            <span className="font-mono text-[11px] text-blue-700 shrink-0">
                              {step.impactLabel}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyMaximizeTodos(activeSimulation)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Commit {activeSimulation.generatedTodos.length} Actions to To-Do Queue
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div
                data-testid="whatif-branch-flow"
                className="space-y-3"
              >
                {/* Root Account Baseline Node */}
                <div className="bg-[#0F172A] text-white px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold">
                      {account.name} Simulation Origin
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      Score {account.databookScore.toFixed(1)} · Baseline ${account.baselineArr}K ARR
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-blue-200 shrink-0">
                    3 Paths
                  </div>
                </div>

                {/* Branching SVG Spine + 3 Strategy Flow Lanes */}
                <div className="relative pl-6 space-y-2.5">
                  <svg
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0 w-6 h-full pointer-events-none"
                    viewBox="0 0 24 300"
                    preserveAspectRatio="none"
                  >
                    {/* Vertical trunk */}
                    <line
                      x1="6"
                      y1="0"
                      x2="6"
                      y2="250"
                      stroke="#cbd5e1"
                      strokeWidth="1.5"
                    />
                    {branchComparison.branches.map((branch, idx) => {
                      const yPos = idx === 0 ? 48 : idx === 1 ? 150 : 250;
                      const isBranchSelected = branch.lever === lever;
                      return (
                        <path
                          key={`spine-${branch.lever}`}
                          d={`M 6 ${Math.max(0, yPos - 26)} C 6 ${yPos}, 14 ${yPos}, 24 ${yPos}`}
                          fill="none"
                          stroke={isBranchSelected ? '#2563eb' : '#94a3b8'}
                          strokeWidth={isBranchSelected ? '2.2' : '1.4'}
                        />
                      );
                    })}
                  </svg>

                  {branchComparison.branches.map((branch) => {
                    const isSelected = branch.lever === lever;
                    const isRecommended =
                      branch.lever === branchComparison.recommendedLever;
                    return (
                      <div
                        key={branch.lever}
                        className={`rounded-lg border p-3 transition-colors ${
                          isSelected
                            ? 'bg-blue-50/50 border-blue-600'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setLever(branch.lever);
                              setSimResult(branch);
                            }}
                            aria-pressed={isSelected}
                            className="text-left min-w-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-semibold text-slate-900">
                                {branch.lever}
                              </span>
                              {isRecommended && (
                                <span className="text-[10px] font-medium text-blue-700">
                                  · Optimal Path
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-600 mt-0.5">
                              <span className="text-emerald-700 font-semibold">
                                +${branch.arrDelta}K
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {branch.winRateBefore}%→{branch.winRateAfter}% win
                              </span>
                              {branch.hoursReallocated > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>+{branch.hoursReallocated}h</span>
                                </>
                              )}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setLever(branch.lever);
                              onApplyMaximizeTodos(branch);
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
                          >
                            Commit
                          </button>
                        </div>

                        {/* Horizontal 3-Step Visual Flow */}
                        <div className="mt-2.5 grid grid-cols-3 gap-1.5 items-stretch">
                          {branch.actionRoute.map((step, sIdx) => (
                            <div key={step.step} className="flex items-center gap-1 min-w-0">
                              <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200/90 rounded px-2 py-1.5 h-full">
                                <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-slate-500">
                                  <span>0{step.step}</span>
                                  <span className="text-blue-700 truncate">
                                    {step.impactLabel}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-800 leading-snug mt-0.5 line-clamp-2">
                                  {step.title}
                                </div>
                              </div>
                              {sIdx < branch.actionRoute.length - 1 && (
                                <ArrowRight
                                  className="w-3 h-3 text-slate-400 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {section === 'signals' && (
          <div className="space-y-4">
            <form onSubmit={handleEvaluateSignal} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="signal-note-input"
                  className="text-xs font-semibold text-slate-900"
                >
                  Evaluate Raw Call / Meeting Note
                </label>
                <select
                  aria-label="Signal source type"
                  value={noteSource}
                  onChange={(e) =>
                    setNoteSource(e.target.value as SignalNote['source'])
                  }
                  className="text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-slate-700"
                >
                  <option value="In-Person Meeting">In-Person Meeting</option>
                  <option value="Call Notes">Call Notes</option>
                  <option value="Email Thread">Email Thread</option>
                  <option value="CRM Update">CRM Update</option>
                </select>
              </div>

              <textarea
                id="signal-note-input"
                rows={3}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={`Paste raw notes from ${account.name} (e.g., "VP Legal confirmed Q4 budget of $250K if SOC2 passes Friday")...`}
                className="w-full p-2.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
              <button
                type="submit"
                className="w-full px-3 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors"
              >
                Evaluate Signal Quality & Auto-Enhance
              </button>
            </form>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                HITL Verification Queue
              </h3>
              {accountSignals.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-lg">
                  No recent signals logged for {account.name}.
                </p>
              ) : (
                accountSignals.map((sig) => (
                  <div
                    key={sig.id}
                    className="p-3 border border-slate-200 rounded-lg space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {sig.source} · {sig.timestamp}
                      </span>
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          sig.valueVerdict === 'High Value'
                            ? 'text-emerald-700'
                            : sig.valueVerdict === 'Needs Context'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {sig.qualityScore}/100 · {sig.valueVerdict}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 italic">"{sig.rawText}"</p>
                    <p className="text-xs text-slate-800 bg-slate-50 p-2 rounded border border-slate-100">
                      {sig.enhancedSummary}
                    </p>

                    {sig.approvalStatus === 'Pending HITL' ? (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onResolveSignalNote(sig.id, 'Dismissed')}
                          className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          Reject Noise
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveSignalNote(sig.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md"
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Approve & Sync MEDDPICC
                        </button>
                      </div>
                    ) : (
                      <div className="text-right text-[11px] font-medium text-slate-500">
                        {sig.approvalStatus === 'Approved'
                          ? 'Synced to Account MEDDPICC'
                          : 'Filtered as Low Signal'}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
