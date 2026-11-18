import React from 'react';
import { ArrowRight, CheckCircle2, GitFork } from 'lucide-react';
import { Account, TwoDegreeBridge } from '../types/gtm';
import { computeTwoDegreeBridges } from '../utils/gtmEngine';

interface TwoDegreeImpactViewProps {
  accounts: Account[];
  anchorAccountId: string;
  onSelectAnchorAccount: (accountId: string) => void;
  bridges: TwoDegreeBridge[];
  onQueueBridgeIntro: (bridgeId: string) => void;
}

export const TwoDegreeImpactView: React.FC<TwoDegreeImpactViewProps> = ({
  accounts,
  anchorAccountId,
  onSelectAnchorAccount,
  bridges,
  onQueueBridgeIntro,
}) => {
  const anchorAccount =
    accounts.find((a) => a.id === anchorAccountId) ?? accounts[0];
  const relevantBridges = computeTwoDegreeBridges(anchorAccount.id, bridges);

  const totalJointUpside = relevantBridges.reduce(
    (sum, b) => sum + b.jointArrUpside,
    0
  );
  const totalRevShare = relevantBridges.reduce(
    (sum, b) => sum + b.revenueShareEstimate,
    0
  );

  const getAccountName = (id: string) =>
    accounts.find((a) => a.id === id)?.name ??
    id.replace('acc-', '').toUpperCase();

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-[1320px]">
      {/* Page Header & Anchor Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 tracking-tight">
            2-Degree Impact: Cross-Account Revenue Network
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Identify self-attention synergies across your own accounts so they can co-sell or partner with each other—with your team acting as the trusted commercial bridge.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="anchor-account-select"
            className="text-xs font-medium text-slate-500 whitespace-nowrap"
          >
            Anchor Account
          </label>
          <select
            id="anchor-account-select"
            value={anchorAccount.id}
            onChange={(e) => onSelectAnchorAccount(e.target.value)}
            className="px-3.5 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name} (Score {acc.databookScore.toFixed(1)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Matched Bridge Partners</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {relevantBridges.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Anchored on {anchorAccount.name}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Joint Ecosystem ARR Upside</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-emerald-700 mt-1">
            +${totalJointUpside}K
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Net-new pie expansion across accounts
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Your Bridge Revenue Share</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-blue-700 mt-1">
            +${totalRevShare}K
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Attributed expansion & platform attach
          </div>
        </div>
      </div>

      {/* Visual Self-Attention Bridge Graph + Opportunity Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Visual Bipartite Knowledge Graph */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Self-Attention Bridge Topology
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Embedding similarity between {anchorAccount.name} and peer portfolio accounts
            </p>
          </div>

          <div className="relative h-[340px] bg-slate-50/70 p-4">
            {relevantBridges.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center">
                No high-confidence 2-degree bridges identified for {anchorAccount.name} yet.
              </div>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {relevantBridges.map((bridge, idx) => {
                    const targetY =
                      relevantBridges.length === 1
                        ? 50
                        : 25 + (idx / (relevantBridges.length - 1)) * 50;
                    return (
                      <path
                        key={bridge.id}
                        d={`M 24 50 C 48 50, 52 ${targetY}, 74 ${targetY}`}
                        fill="none"
                        stroke={bridge.queued ? '#059669' : '#2563eb'}
                        strokeWidth={bridge.synergyScore > 85 ? '0.6' : '0.35'}
                        strokeDasharray={bridge.queued ? undefined : '1.2 0.8'}
                      />
                    );
                  })}
                </svg>

                {/* Anchor Node */}
                <div
                  style={{ left: '22%', top: '50%' }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-[#0F172A] text-white px-4 py-3 rounded-xl text-center shadow-sm"
                >
                  <div className="text-xs font-semibold">{anchorAccount.name}</div>
                  <div className="text-[10px] text-slate-300 font-mono mt-0.5">
                    Anchor · {anchorAccount.databookScore.toFixed(1)}
                  </div>
                </div>

                {/* Partner Nodes */}
                {relevantBridges.map((bridge, idx) => {
                  const partnerId =
                    bridge.anchorAccountId === anchorAccount.id
                      ? bridge.partnerAccountId
                      : bridge.anchorAccountId;
                  const partnerName = getAccountName(partnerId);
                  const targetY =
                    relevantBridges.length === 1
                      ? 50
                      : 25 + (idx / (relevantBridges.length - 1)) * 50;

                  return (
                    <button
                      key={bridge.id}
                      type="button"
                      onClick={() => onSelectAnchorAccount(partnerId)}
                      style={{ left: '75%', top: `${targetY}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 bg-white border border-slate-300 hover:border-blue-600 px-3.5 py-2.5 rounded-xl text-left shadow-2xs transition-colors max-w-[175px]"
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        {partnerName}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-blue-700 mt-0.5">
                        {bridge.synergyScore}% synergy · +${bridge.jointArrUpside}K
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        {/* Right: Actionable Bridge Playbooks */}
        <div className="xl:col-span-7 space-y-4">
          {relevantBridges.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <p className="text-sm font-medium text-slate-800">
                Select Docusign, Amazon, or Anthropic to inspect active 2-degree bridges.
              </p>
            </div>
          ) : (
            relevantBridges.map((bridge) => {
              const partnerId =
                bridge.anchorAccountId === anchorAccount.id
                  ? bridge.partnerAccountId
                  : bridge.anchorAccountId;
              const partnerName = getAccountName(partnerId);

              return (
                <article
                  key={bridge.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <GitFork className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                        <span className="font-medium text-slate-800">
                          {anchorAccount.name} × {partnerName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-blue-700 font-semibold">
                          {bridge.synergyScore}% Match
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900 mt-1">
                        {bridge.jointUseCase}
                      </h3>
                    </div>

                    <div className="sm:text-right shrink-0">
                      <div className="font-mono tabular-nums text-sm font-semibold text-emerald-700 whitespace-nowrap">
                        +${bridge.jointArrUpside}K Joint ARR
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        +${bridge.revenueShareEstimate}K your share
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {bridge.bridgeThesis}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-xs text-slate-700">
                      <span className="font-semibold">Bridge Move:</span>{' '}
                      {bridge.recommendedIntro}
                    </p>

                    {bridge.queued ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Added to Action Queue
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onQueueBridgeIntro(bridge.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Queue Joint Intro
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
