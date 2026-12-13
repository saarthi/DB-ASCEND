import React, { useState } from 'react';
import { Account } from '../types/gtm';
import { computeMeddpiccHealth } from '../utils/gtmEngine';

interface KnowledgeGraphCanvasProps {
  repName: string;
  territoryName: string;
  accounts: Account[];
  selectedAccountId: string;
  onSelectAccount: (accountId: string) => void;
  selectedStakeholderId: string | null;
  onSelectStakeholder: (stakeholderId: string | null) => void;
}

type GraphLayer = 'all' | 'buyers' | 'usecases';

interface Point {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
}

export const KnowledgeGraphCanvas: React.FC<KnowledgeGraphCanvasProps> = ({
  repName,
  territoryName,
  accounts,
  selectedAccountId,
  onSelectAccount,
  selectedStakeholderId,
  onSelectStakeholder,
}) => {
  const [layer, setLayer] = useState<GraphLayer>('all');

  const selectedAccount =
    accounts.find((a) => a.id === selectedAccountId) ?? accounts[0];

  // Deterministic, collision-free radial/hierarchical layout in percentage coordinates
  // Center hub at (28, 50) for Territory Rep, accounts fan along arc on left-center,
  // while selected account's Decision Makers & Use Cases fan cleanly on the right half!
  const hubPos: Point = { x: 14, y: 50 };

  const accountPositions: Record<string, Point> = {};
  const count = Math.max(accounts.length, 1);
  accounts.forEach((acc, idx) => {
    const spreadY = count === 1 ? 50 : 16 + (idx / (count - 1)) * 68;
    const arcOffsetX = Math.sin((idx / Math.max(count - 1, 1)) * Math.PI) * 8;
    accountPositions[acc.id] = {
      x: 34 + arcOffsetX,
      y: spreadY,
    };
  });

  const stakeholders = selectedAccount?.stakeholders ?? [];
  const useCases = selectedAccount?.useCases ?? [];

  const stakeholderPositions: Record<string, Point> = {};
  stakeholders.forEach((st, idx) => {
    const startY = 16;
    const endY = 56;
    const y =
      stakeholders.length === 1
        ? 34
        : startY + (idx / (stakeholders.length - 1)) * (endY - startY);
    stakeholderPositions[st.id] = { x: 67, y };
  });

  const useCasePositions: Record<string, Point> = {};
  useCases.forEach((uc, idx) => {
    const startY = layer === 'usecases' ? 24 : 68;
    const endY = layer === 'usecases' ? 76 : 86;
    const y =
      useCases.length === 1
        ? (startY + endY) / 2
        : startY + (idx / (useCases.length - 1)) * (endY - startY);
    useCasePositions[uc.id] = { x: 84, y };
  });

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header & Layer Filter */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Account & Decision-Maker Knowledge Graph
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Circle size reflects Sales GTM Agent propensity score · Click any account to inspect MEDDPICC & Maximize paths
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          role="group"
          aria-label="Knowledge graph layers"
        >
          {(
            [
              { id: 'all', label: 'All Signals' },
              { id: 'buyers', label: 'Buyers Only' },
              { id: 'usecases', label: 'Use Cases' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLayer(opt.id)}
              aria-pressed={layer === opt.id}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                layer === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Column Axis Subheader (Zero overlap with graph nodes) */}
      <div className="px-5 py-2 bg-slate-50 border-b border-slate-100 grid grid-cols-12 text-[11px] font-medium text-slate-500">
        <div className="col-span-2">Territory Hub</div>
        <div className="col-span-4">Accounts (Sized by Score)</div>
        <div className="col-span-6">
          {layer === 'usecases'
            ? 'Prioritized Use Cases'
            : layer === 'buyers'
              ? 'Decision Makers & Influencers'
              : 'Decision Makers & Prioritized Use Cases'}
        </div>
      </div>

      {/* Interactive Graph Surface */}
      {accounts.length === 0 ? (
        <div className="h-[420px] flex flex-col items-center justify-center text-center px-6">
          <p className="text-sm font-medium text-slate-800">
            No accounts match your filter in {territoryName}.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Clear the account search box to restore the full territory constellation.
          </p>
        </div>
      ) : (
        <div
          data-testid="knowledge-graph-canvas"
          className="relative h-[470px] w-full bg-slate-50/70 overflow-hidden"
        >
          {/* Recompute balanced coordinates inside safe 12%..88% vertical box */}
          {(() => {
            const safeHub: Point = { x: 11, y: 50 };
            const safeAccounts: Record<string, Point> = {};
            accounts.forEach((acc, idx) => {
              const spreadY = count === 1 ? 50 : 14 + (idx / (count - 1)) * 72;
              const arcOffsetX =
                Math.sin((idx / Math.max(count - 1, 1)) * Math.PI) * 6;
              safeAccounts[acc.id] = { x: 31 + arcOffsetX, y: spreadY };
            });

            const safeBuyers: Record<string, Point> = {};
            stakeholders.forEach((st, idx) => {
              const startY = layer === 'buyers' ? 18 : 13;
              const endY = layer === 'buyers' ? 82 : 55;
              const y =
                stakeholders.length === 1
                  ? (startY + endY) / 2
                  : startY + (idx / (stakeholders.length - 1)) * (endY - startY);
              safeBuyers[st.id] = { x: 63, y };
            });

            const safeUseCases: Record<string, Point> = {};
            useCases.forEach((uc, idx) => {
              const startY = layer === 'usecases' ? 28 : 71;
              const endY = layer === 'usecases' ? 72 : 87;
              const y =
                useCases.length === 1
                  ? (startY + endY) / 2
                  : startY + (idx / (useCases.length - 1)) * (endY - startY);
              safeUseCases[uc.id] = { x: 78, y };
            });

            return (
              <>
                {/* Subtle coordinate grid backdrop */}
                <svg
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <pattern
                      id="graph-grid"
                      width="10"
                      height="10"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 10 0 L 0 0 0 10"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="0.18"
                      />
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#graph-grid)" />

                  {/* Edges: Territory Rep Hub -> Accounts */}
                  {accounts.map((acc) => {
                    const target = safeAccounts[acc.id];
                    const isSelected = acc.id === selectedAccount?.id;
                    return (
                      <path
                        key={`edge-hub-${acc.id}`}
                        d={`M ${safeHub.x} ${safeHub.y} C ${(safeHub.x + target.x) / 2} ${safeHub.y}, ${(safeHub.x + target.x) / 2} ${target.y}, ${target.x} ${target.y}`}
                        fill="none"
                        stroke={
                          isSelected
                            ? '#2563eb'
                            : acc.databookScore < 2.0
                              ? '#e11d48'
                              : '#cbd5e1'
                        }
                        strokeWidth={isSelected ? '0.45' : '0.25'}
                        strokeDasharray={
                          acc.databookScore < 2.0 ? '1 0.8' : undefined
                        }
                      />
                    );
                  })}

                  {/* Edges: Selected Account -> Stakeholders */}
                  {selectedAccount &&
                    layer !== 'usecases' &&
                    stakeholders.map((st) => {
                      const src = safeAccounts[selectedAccount.id];
                      const dst = safeBuyers[st.id];
                      if (!src || !dst) return null;
                      const isFocused = selectedStakeholderId === st.id;
                      return (
                        <path
                          key={`edge-st-${st.id}`}
                          d={`M ${src.x} ${src.y} C ${(src.x + dst.x) / 2} ${src.y}, ${(src.x + dst.x) / 2} ${dst.y}, ${dst.x} ${dst.y}`}
                          fill="none"
                          stroke={
                            isFocused
                              ? '#0f172a'
                              : st.role === 'Blocker'
                                ? '#d97706'
                                : '#3b82f6'
                          }
                          strokeWidth={isFocused ? '0.45' : '0.26'}
                          strokeOpacity={0.75}
                        />
                      );
                    })}

                  {/* Edges: Selected Account -> Use Cases */}
                  {selectedAccount &&
                    layer !== 'buyers' &&
                    useCases.map((uc) => {
                      const src = safeAccounts[selectedAccount.id];
                      const dst = safeUseCases[uc.id];
                      if (!src || !dst) return null;
                      return (
                        <path
                          key={`edge-uc-${uc.id}`}
                          d={`M ${src.x} ${src.y} C ${(src.x + dst.x) / 2} ${src.y}, ${(src.x + dst.x) / 2} ${dst.y}, ${dst.x} ${dst.y}`}
                          fill="none"
                          stroke="#059669"
                          strokeWidth="0.28"
                          strokeDasharray="0.9 0.6"
                          strokeOpacity={0.8}
                        />
                      );
                    })}
                </svg>

                {/* Hub Node */}
                <div
                  style={{ left: `${safeHub.x}%`, top: `${safeHub.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 bg-[#0F172A] text-white px-3 py-2.5 rounded-xl border border-slate-700 shadow-sm w-[112px] text-center pointer-events-none"
                >
                  <div className="text-xs font-semibold truncate">
                    {repName.trim() || 'Rep'}
                  </div>
                  <div className="text-[10px] text-slate-300 truncate mt-0.5">
                    {territoryName}
                  </div>
                </div>

                {/* Account Nodes (Accessible Buttons sized by Databook Score) */}
                {accounts.map((acc) => {
                  const pos = safeAccounts[acc.id];
                  const isSelected = acc.id === selectedAccount?.id;
                  const health = computeMeddpiccHealth(acc);
                  const isDisqualify =
                    acc.status === 'Disqualify Recommended' ||
                    health.disqualifyRecommended;
                  const diameter = Math.round(58 + acc.databookScore * 8);

                  return (
                    <button
                      key={acc.id}
                      type="button"
                      aria-label={`Select account ${acc.name}, Sales GTM Agent score ${acc.databookScore.toFixed(1)}, projected $${acc.projectedArr}K`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        onSelectAccount(acc.id);
                        onSelectStakeholder(null);
                      }}
                      style={{
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        width: `${diameter}px`,
                        height: `${diameter}px`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex flex-col items-center justify-center transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                        isSelected
                          ? 'bg-blue-600 text-white ring-4 ring-blue-600/20 scale-105 z-20'
                          : isDisqualify
                            ? 'bg-white text-rose-800 border-2 border-dashed border-rose-400 hover:border-rose-600 z-10'
                            : 'bg-white text-slate-900 border border-slate-300 hover:border-blue-500 z-10'
                      }`}
                    >
                      <span className="text-[11px] font-semibold leading-tight px-1 truncate max-w-[92%]">
                        {acc.name}
                      </span>
                      <span
                        className={`font-mono tabular-nums text-[11px] font-semibold mt-0.5 ${
                          isSelected
                            ? 'text-blue-100'
                            : isDisqualify
                              ? 'text-rose-700'
                              : 'text-emerald-700'
                        }`}
                      >
                        {acc.databookScore.toFixed(1)}
                      </span>
                    </button>
                  );
                })}

                {/* Stakeholder Nodes for Selected Account */}
                {selectedAccount &&
                  layer !== 'usecases' &&
                  stakeholders.map((st) => {
                    const pos = safeBuyers[st.id];
                    const isStSelected = selectedStakeholderId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        aria-label={`Inspect stakeholder ${st.name}, ${st.role}`}
                        aria-pressed={isStSelected}
                        onClick={() =>
                          onSelectStakeholder(isStSelected ? null : st.id)
                        }
                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg border text-left transition-colors duration-150 w-[184px] z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isStSelected
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-slate-900 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="text-xs font-semibold truncate">
                          {st.name}
                        </div>
                        <div
                          className={`text-[10px] truncate ${
                            isStSelected
                              ? 'text-slate-300'
                              : st.role === 'Blocker'
                                ? 'text-amber-700'
                                : st.role === 'Economic Buyer'
                                  ? 'text-blue-700'
                                  : 'text-slate-500'
                          }`}
                        >
                          {st.role} · {st.sentiment}
                        </div>
                      </button>
                    );
                  })}

                {/* Use Case Nodes for Selected Account */}
                {selectedAccount &&
                  layer !== 'buyers' &&
                  useCases.map((uc) => {
                    const pos = safeUseCases[uc.id];
                    return (
                      <div
                        key={uc.id}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 bg-white border border-emerald-200 px-3 py-1.5 rounded-lg w-[220px] z-10 pointer-events-none"
                      >
                        <div className="text-[11px] font-semibold text-slate-900 truncate">
                          {uc.name}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-emerald-700 mt-0.5">
                          +${uc.potentialArr}K · {uc.propensity}% fit
                        </div>
                      </div>
                    );
                  })}
              </>
            );
          })()}
        </div>
      )}

      {/* Selected Stakeholder Contextual Bar (if clicked) */}
      {selectedAccount && selectedStakeholderId && (
        <div className="px-5 py-2.5 bg-slate-900 text-slate-100 text-xs flex flex-wrap items-center justify-between gap-2">
          {(() => {
            const st = selectedAccount.stakeholders.find(
              (s) => s.id === selectedStakeholderId
            );
            if (!st) return null;
            return (
              <>
                <div>
                  <span className="font-semibold text-white">{st.name}</span>
                  <span className="text-slate-400">
                    {' '}
                    · {st.title} · {st.role} ({st.influence} Influence)
                  </span>
                </div>
                <div className="text-slate-300 font-mono text-[11px]">
                  Last Touch: {st.lastTouch}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};
