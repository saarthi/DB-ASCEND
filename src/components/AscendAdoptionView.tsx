import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bot,
  Check,
  Hash,
  Lock,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Unlock,
  Users,
} from 'lucide-react';
import {
  AscendAgentItem,
  OrgMandateId,
  OrgMandateItem,
  SlackDigestPayload,
  TodoItem,
  WorkspaceTab,
} from '../types/gtm';

interface AscendAdoptionViewProps {
  agents: AscendAgentItem[];
  mandates: OrgMandateItem[];
  todos: TodoItem[];
  slackDigest: SlackDigestPayload;
  slackAutoEnabled: boolean;
  lastSlackSentLabel: string;
  lastAgentRunLabel: string;
  habitMetrics: {
    enforcedCount: number;
    totalMandates: number;
    mandateComplianceAvg: number;
    agentsReadyCount: number;
    todayCompletionPct: number;
    combinedHabitScore: number;
  };
  onToggleSlackAuto: () => void;
  onSendSlackDigest: () => void;
  onRunAgentCycle: () => void;
  onToggleMandate: (id: OrgMandateId) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
}

export const AscendAdoptionView: React.FC<AscendAdoptionViewProps> = ({
  agents,
  mandates,
  todos,
  slackDigest,
  slackAutoEnabled,
  lastSlackSentLabel,
  lastAgentRunLabel,
  habitMetrics,
  onToggleSlackAuto,
  onSendSlackDigest,
  onRunAgentCycle,
  onToggleMandate,
  onNavigateTab,
}) => {
  const [managerReviewMode, setManagerReviewMode] = useState(false);

  const completedToday = todos.filter((t) => t.horizon === 'Today' && t.completed);
  const totalToday = todos.filter((t) => t.horizon === 'Today').length;
  const closedImpactK = completedToday.reduce((s, t) => s + t.impactArr, 0);

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-[1440px]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-semibold text-slate-900">
            GTM AI Agents, Organizational Mandates & Slack Cadence
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Two adoption pillars working together: autonomous AI agents running the daily prep loop alongside leadership mandates that make DB_ASCEND the operating habit.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-right">
            <div className="text-[10px] text-slate-500">Habit & Agent Score</div>
            <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700">
              {habitMetrics.combinedHabitScore}%
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('ascend')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            Back to Goal View
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Dual Engine Grid: Tech Adoption (AI Agents) + Org Behavior (Mandates) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Technology Adoption — 4 Autonomous AI Agents */}
        <section
          aria-label="Technology Adoption AI Agents"
          className="xl:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Bot className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Technology Adoption — AI Agents Run the Loop
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Autonomous goal, signal, strategy & execution prep ({lastAgentRunLabel})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onRunAgentCycle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              Run Agent Loop
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{agent.name}</span>
                    <span className="font-mono text-[11px] text-emerald-700 font-medium">
                      {agent.status}
                    </span>
                    <span className="text-slate-500">· {agent.roleTitle}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {agent.description}
                  </p>
                  <p className="text-xs font-medium text-slate-900 pt-0.5">
                    Live finding:{' '}
                    <span className="font-normal text-slate-700">{agent.liveFinding}</span>
                  </p>
                  <div className="text-[11px] font-mono text-slate-400">
                    {agent.triggerCadence} · Last run {agent.lastRunLabel}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateTab(agent.targetTab)}
                  className="self-start inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {agent.targetActionLabel}
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Organizational Behavior — Mandates Make It the Habit */}
        <section
          aria-label="Organizational Behavior Mandates"
          className="xl:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Org Behavior — Mandates Make It the Habit
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Operating rules so standups, forecasts & 1:1s run inside Ascend
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setManagerReviewMode((v) => !v)}
              aria-pressed={managerReviewMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                managerReviewMode
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              {managerReviewMode ? 'Exit 1:1 Coaching' : '1:1 Coaching View'}
            </button>
          </div>

          {managerReviewMode && (
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <div className="text-[11px] text-slate-500">Actions Closed Today</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-slate-900 mt-0.5">
                  {completedToday.length} / {totalToday}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">ARR Impact Executed</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700 mt-0.5">
                  +${closedImpactK.toLocaleString()}K
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Enforced Mandates</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-blue-700 mt-0.5">
                  {habitMetrics.enforcedCount} / {habitMetrics.totalMandates} active
                </div>
              </div>
            </div>
          )}

          <div className="divide-y divide-slate-100">
            {mandates.map((mandate) => (
              <div
                key={mandate.id}
                className="px-5 py-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900">{mandate.title}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500">{mandate.cadence}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span
                      className={`font-mono tabular-nums font-medium ${
                        mandate.enforced ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {mandate.enforced ? `${mandate.compliancePct}% compliance` : 'Advisory only'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {mandate.ruleSummary}
                  </p>
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
                    <span>Owner: {mandate.owner}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600">{mandate.proofMetric}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleMandate(mandate.id)}
                  aria-pressed={mandate.enforced}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    mandate.enforced
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {mandate.enforced ? (
                    <>
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      Enforced
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3" aria-hidden="true" />
                      Enable Mandate
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="px-5 py-3 bg-[#0F172A] text-slate-100 text-xs flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <Target className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
              Engineers start the day vibing — GTM opens in DB_ASCEND to hit ARR goals.
            </span>
            <span className="font-mono text-[11px] text-blue-300 whitespace-nowrap shrink-0 inline-flex items-center gap-1">
              <Check className="w-3 h-3" aria-hidden="true" />
              {habitMetrics.enforcedCount}/{habitMetrics.totalMandates} Mandates Live
            </span>
          </div>
        </section>
      </div>

      {/* Daily Slack Notification Configuration & Preview */}
      <section
        aria-label="Daily Slack Notification Channel"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Daily Slack Morning Push
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Automated 7:30 AM digest pushed to {slackDigest.channel} before morning standup
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleSlackAuto}
              aria-pressed={slackAutoEnabled}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                slackAutoEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              {slackAutoEnabled ? 'Auto 7:30 AM · On' : 'Auto Push · Paused'}
            </button>
            <button
              type="button"
              onClick={onSendSlackDigest}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
              Push Brief to Slack Now
            </button>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <div className="w-6 h-6 rounded-md bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
                </div>
                <span className="font-semibold text-slate-900">DB_ASCEND Bot</span>
                <span className="text-[11px] font-mono text-slate-500">APP</span>
              </div>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-mono text-slate-500 whitespace-nowrap">
                <Hash className="w-3 h-3 shrink-0" aria-hidden="true" />
                gtm-ascend-daily · 7:30 AM
              </span>
            </div>

            <p className="text-xs text-slate-800 leading-relaxed">{slackDigest.headline}</p>

            <div className="bg-white border border-slate-200 rounded-md p-3 space-y-1.5">
              {slackDigest.arrSummaryLines.map((line) => (
                <div
                  key={line.label}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-medium text-slate-600">{line.label}</span>
                  <span className="font-mono tabular-nums text-slate-900 text-[11px] font-medium">
                    {line.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3 text-xs">
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <div className="text-[11px] text-slate-500">Highlighted Action in Push</div>
              <div className="font-semibold text-slate-900">
                {slackDigest.topActionAccount} (+${slackDigest.topActionImpactK}K)
              </div>
              <p className="text-slate-600 leading-snug">{slackDigest.topActionTitle}</p>
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              Last Slack delivery: {lastSlackSentLabel}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
