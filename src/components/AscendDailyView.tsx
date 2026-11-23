import React from 'react';
import { ArrowRight, Compass, Send, Zap } from 'lucide-react';
import { AscendGoalSummary, Territory, WorkspaceTab } from '../types/gtm';

interface AscendDailyViewProps {
  repName: string;
  onRepNameChange: (name: string) => void;
  territories: Territory[];
  selectedTerritoryId: string;
  onSelectTerritory: (id: string) => void;
  goals: AscendGoalSummary;
  onSendSlackDigest: () => void;
  onOptimizeRevenue: () => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

export const AscendDailyView: React.FC<AscendDailyViewProps> = ({
  repName,
  onRepNameChange,
  territories,
  selectedTerritoryId,
  onSelectTerritory,
  goals,
  onSendSlackDigest,
  onOptimizeRevenue,
  onNavigateTab,
}) => {
  const myGoal = goals.levels[0];
  const teamGoal = goals.levels[1];
  const companyGoal = goals.levels[2];

  const barColorClass = (id: 'my' | 'team' | 'company') => {
    if (id === 'my') return 'bg-blue-600';
    if (id === 'team') return 'bg-indigo-600';
    return 'bg-slate-800';
  };

  return (
    <div className="p-5 lg:p-8 max-w-[1280px] space-y-6">
      {/* Header: Name + Territory + Actions */}
      <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
            <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>DB_ASCEND · Daily Starting View</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums text-slate-600">
              {goals.daysLeftInQuarter}d left in Q4
            </span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 mt-1">
            {repName}’s Goal vs. Team & Company ARR
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
            <label htmlFor="ascend-rep-input" className="text-xs font-medium text-slate-500">
              Name
            </label>
            <input
              id="ascend-rep-input"
              type="text"
              value={repName}
              onChange={(e) => onRepNameChange(e.target.value)}
              className="w-24 text-xs font-medium text-slate-900 bg-transparent focus:outline-none"
            />
          </div>

          <select
            aria-label="Ascend territory selector"
            value={selectedTerritoryId}
            onChange={(e) => onSelectTerritory(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {territories.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.region})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onSendSlackDigest}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            Send to Slack
          </button>

          <button
            type="button"
            onClick={onOptimizeRevenue}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            Optimize Revenue
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Top 3 Focused Metrics Strip */}
      <section
        aria-label="Core Quota and ARR Gap Metrics"
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">My Remaining Gap to Quota</div>
          <div className="flex items-baseline justify-between gap-2 mt-1.5">
            <span className="font-mono tabular-nums text-2xl font-semibold text-rose-700">
              ${myGoal.gapArrK.toLocaleString()}K
            </span>
            <span className="font-mono tabular-nums text-xs text-slate-600">
              ${myGoal.committedArrK.toLocaleString()}K / ${myGoal.goalArrK.toLocaleString()}K
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">My Attainment vs. Team & Company</div>
          <div className="flex items-baseline gap-3 mt-1.5 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-blue-700">{myGoal.attainmentPct}%</span>
            <span className="text-xs text-slate-500">
              vs <strong className="text-emerald-700">{teamGoal.attainmentPct}% Team</strong> ·{' '}
              <strong className="text-slate-900">{companyGoal.attainmentPct}% Company</strong>
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Available Expansion Upside</div>
          <div className="flex items-baseline justify-between gap-2 mt-1.5">
            <span className="font-mono tabular-nums text-2xl font-semibold text-emerald-700">
              +${myGoal.aiPathArrK.toLocaleString()}K
            </span>
            <span className="text-xs text-slate-600">
              Covers {goals.gapCoveragePctByTopTwo}% via top 2 deals
            </span>
          </div>
        </div>
      </section>

      {/* Horizontal Bar Graph: Revenue vs Goals (My ARR / Team ARR / Company ARR) */}
      <section
        aria-label="Revenue versus goals comparison"
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Revenue vs. Goals — My ARR, Team ARR & Company ARR
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Solid fill shows committed ARR against Q4 target; emerald bar shows active expansion upside available to close the gap.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" aria-hidden="true" />
              Committed ARR
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" aria-hidden="true" />
              Expansion Path Upside
            </span>
          </div>
        </div>

        <div className="space-y-5">
          {goals.levels.map((level) => {
            const upliftPctWidth = Math.max(
              0,
              level.withPathAttainmentPct - level.attainmentPct
            );
            return (
              <div key={level.id} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-sm font-semibold text-slate-900">
                      {level.label}
                    </span>
                    <span className="text-xs text-slate-500">{level.sublabel}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
                    <span className="text-slate-900 font-semibold">
                      ${level.committedArrK.toLocaleString()}K
                    </span>
                    <span className="text-slate-400">/</span>
                    <span className="text-slate-600">
                      ${level.goalArrK.toLocaleString()}K goal
                    </span>
                    <span className="text-blue-700 font-semibold">
                      {level.attainmentPct}%
                    </span>
                    <span className="text-emerald-700 font-medium hidden sm:inline">
                      (+${level.aiPathArrK.toLocaleString()}K upside)
                    </span>
                    <span className="text-rose-700 font-semibold">
                      · Gap ${level.gapArrK.toLocaleString()}K
                    </span>
                  </div>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${level.label} attainment ${level.attainmentPct} percent`}
                  aria-valuenow={level.attainmentPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-4 w-full bg-slate-100 rounded-md overflow-hidden flex border border-slate-200/70"
                >
                  <div
                    className={`h-full transition-all duration-300 ${barColorClass(level.id)}`}
                    style={{ width: `${level.attainmentPct}%` }}
                  />
                  {upliftPctWidth > 0 && (
                    <div
                      className="h-full bg-emerald-400/85 transition-all duration-300"
                      style={{ width: `${upliftPctWidth}%` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Wizard Narrative & Primary Transition */}
        <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-700">
              <strong className="font-semibold text-slate-900">Next Best Path:</strong>{' '}
              {goals.gapNarrative}
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('adoption')}
              className="text-xs font-medium text-slate-500 hover:text-blue-700 transition-colors"
            >
              Configure AI Agents, Org Mandates & Daily Slack Push →
            </button>
          </div>

          <button
            type="button"
            onClick={onOptimizeRevenue}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            Optimize Revenue
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
