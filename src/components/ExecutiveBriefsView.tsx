import React, { useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Mail,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { ExecutiveCheckIn } from '../types/gtm';
import { buildPersonalizedExecCrm } from '../utils/gtmEngine';

interface ExecutiveBriefsViewProps {
  checkIns: ExecutiveCheckIn[];
  emailScanCompleted: boolean;
  onScanExecEmail: () => void;
  onNudgeRep: (id: string) => void;
  onApproveDispatch: (id: string, editedSubject: string, editedBody: string) => void;
  onDismissCheckIn: (id: string) => void;
}

type ExecFilter = 'ALL' | 'CEO' | 'CRO' | 'CPO';

export const ExecutiveBriefsView: React.FC<ExecutiveBriefsViewProps> = ({
  checkIns,
  emailScanCompleted,
  onScanExecEmail,
  onNudgeRep,
  onApproveDispatch,
  onDismissCheckIn,
}) => {
  const [execFilter, setExecFilter] = useState<ExecFilter>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const personalizedCrm = buildPersonalizedExecCrm(checkIns, execFilter);
  const visibleItems = personalizedCrm.items;

  const pendingCount = visibleItems.filter(
    (c) => c.hitlStatus === 'Pending HITL'
  ).length;
  const dispatchedCount = visibleItems.filter(
    (c) => c.hitlStatus === 'Dispatched'
  ).length;

  const startEditing = (item: ExecutiveCheckIn) => {
    setEditingId(item.id);
    setDraftSubject(item.agentDraftEmailSubject);
    setDraftBody(item.agentDraftBody);
  };

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-[1240px]">
      {/* Header + Exec Persona Filter + Scan Exec Email */}
      <div className="border-b border-slate-200 pb-5 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-slate-900 tracking-tight">
              Executive Loop-Closure & Personalized Exec CRM
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Keep CEO, CRO, and CPO sponsors continuously updated on every customer meeting they joined. Combines executive inbox threads, calendar invites, and CRM status to catch silent gaps automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs shrink-0">
            <div>
              <div className="text-slate-500">Silent Gaps</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-rose-700">
                {personalizedCrm.silentGapCount}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <div className="text-slate-500">Awaiting HITL</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-amber-700">
                {pendingCount}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <div className="text-slate-500">Closed Loops</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-emerald-700">
                {dispatchedCount}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <div className="text-slate-500">Watched Pipeline</div>
              <div className="font-mono tabular-nums text-lg font-semibold text-slate-900">
                ${personalizedCrm.watchedPipelineK}K
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Exec Persona Selector */}
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Filter by executive sponsor"
          >
            {(
              [
                { id: 'ALL', label: 'All Executives' },
                { id: 'CEO', label: 'CEO · David Park' },
                { id: 'CRO', label: 'CRO · Samantha Chen' },
                { id: 'CPO', label: 'CPO · Arjun Mehta' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setExecFilter(opt.id)}
                aria-pressed={execFilter === opt.id}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  execFilter === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onScanExecEmail}
            disabled={emailScanCompleted}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              emailScanCompleted
                ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-default'
                : 'bg-[#0F172A] hover:bg-slate-800 text-white'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            {emailScanCompleted
              ? 'Exec Email + CRM Synced'
              : 'Scan Exec Email & Refresh CRM'}
          </button>
        </div>
      </div>

      {/* Section 1: Personalized Executive CRM Watchlist */}
      <section
        aria-label="Personalized Executive CRM Watchlist"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Personalized Executive CRM — Accounts You Touched
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live fusion of your executive email threads and rep CRM updates so no customer intro goes dark.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {visibleItems.length} tracked account{visibleItems.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                <th className="py-2.5 px-5">Account & Exec</th>
                <th className="py-2.5 px-4">Looped By</th>
                <th className="py-2.5 px-4">Exec Email + CRM Synthesis</th>
                <th className="py-2.5 px-4 text-right">Impact</th>
                <th className="py-2.5 px-4">Loop Status</th>
                <th className="py-2.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visibleItems.map((item) => (
                <tr key={`crm-${item.id}`} className="hover:bg-slate-50/60 align-top">
                  <td className="py-3 px-5 whitespace-nowrap">
                    <div className="font-semibold text-slate-900">
                      {item.accountName}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {item.execName}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-medium text-slate-800">
                      {item.repOwner}
                    </div>
                    <div className="font-mono tabular-nums text-[11px] text-slate-500 mt-0.5">
                      {item.daysSinceExecTouch === 0
                        ? 'Updated today'
                        : `${item.daysSinceExecTouch}d since touch`}
                    </div>
                  </td>
                  <td className="py-3 px-4 max-w-[440px]">
                    <div className="text-slate-900 font-medium leading-snug">
                      {item.personalizedExecSummary}
                    </div>
                    <div className="flex items-start gap-1.5 text-[11px] text-slate-500 mt-1">
                      <Mail className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item.execEmailSignal}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                    ${item.interventionImpactArr}K
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        item.crmLoopStatus === 'Silent Gap'
                          ? 'text-rose-700'
                          : item.crmLoopStatus === 'Rep Nudged'
                            ? 'text-amber-700'
                            : item.crmLoopStatus === 'Closed Loop'
                              ? 'text-emerald-700'
                              : 'text-blue-700'
                      }`}
                    >
                      {item.crmLoopStatus === 'Silent Gap' && (
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {item.crmLoopStatus}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    {item.crmLoopStatus === 'Silent Gap' ||
                    item.crmLoopStatus === 'Active Loop' ? (
                      <button
                        type="button"
                        onClick={() => onNudgeRep(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <BellRing className="w-3 h-3 text-amber-600" aria-hidden="true" />
                        Nudge {item.repOwner}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-500">
                        {item.crmLoopStatus === 'Rep Nudged'
                          ? 'Update queued'
                          : 'Synced'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Agent Follow-Up & Loop-Closure HITL Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Last-Mile Agent Follow-Ups (Awaiting Exec / Rep Approval)
          </h2>
          <span className="text-xs text-slate-500">
            Synthesized from Exec Email, In-Person, Call Notes & CRM
          </span>
        </div>

        {visibleItems.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">
                      {item.execPersona} Sponsor
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.execName}</span>
                    <span aria-hidden="true">·</span>
                    <span>Looped by {item.repOwner}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Sources: {item.sources.join(', ')}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mt-1">
                    {item.accountName} — Executive Loop Follow-Up
                  </h3>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                    ${item.interventionImpactArr}K Impact
                  </div>
                  <div
                    className={`text-xs font-medium mt-0.5 ${
                      item.hitlStatus === 'Dispatched'
                        ? 'text-emerald-700'
                        : item.crmLoopStatus === 'Silent Gap'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {item.hitlStatus} · {item.crmLoopStatus}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <p className="text-slate-600 leading-relaxed">
                  {item.meetingContext}
                </p>
                <p className="text-slate-800 font-medium">
                  {item.execEmailSignal}
                </p>
              </div>

              {/* Agent Proposed Draft */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs gap-3">
                  <span className="font-semibold text-slate-900">
                    Agent Proposed Next Step: {item.agentDraftAction}
                  </span>
                  {item.hitlStatus === 'Pending HITL' && !isEditing && (
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      className="text-blue-700 font-medium hover:underline shrink-0"
                    >
                      Edit Draft
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2.5 pt-1">
                    <input
                      type="text"
                      aria-label="Follow-up email subject"
                      value={draftSubject}
                      onChange={(e) => setDraftSubject(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md"
                    />
                    <textarea
                      rows={3}
                      aria-label="Follow-up email body"
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                ) : (
                  <div className="text-xs text-slate-700 space-y-1">
                    <div className="font-medium text-slate-900">
                      Subject: {item.agentDraftEmailSubject}
                    </div>
                    <p className="text-slate-600">{item.agentDraftBody}</p>
                  </div>
                )}
              </div>

              {/* HITL Controls */}
              {item.hitlStatus === 'Pending HITL' ? (
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      onDismissCheckIn(item.id);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Dismiss
                  </button>
                  {(item.crmLoopStatus === 'Silent Gap' ||
                    item.crmLoopStatus === 'Active Loop') && (
                    <button
                      type="button"
                      onClick={() => onNudgeRep(item.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <BellRing className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                      Nudge {item.repOwner} for Status
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const subj = isEditing
                        ? draftSubject
                        : item.agentDraftEmailSubject;
                      const body = isEditing ? draftBody : item.agentDraftBody;
                      setEditingId(null);
                      onApproveDispatch(item.id, subj, body);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Approve & Dispatch Follow-Up
                  </button>
                </div>
              ) : item.hitlStatus === 'Dispatched' ? (
                <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Follow-up dispatched and synced to Personalized Exec CRM
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
};
