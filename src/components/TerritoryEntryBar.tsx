import React from 'react';
import { Search, Zap, ArrowUpRight, Clock } from 'lucide-react';
import { Territory } from '../types/gtm';
import { PortfolioImpactMetrics } from '../utils/gtmEngine';

interface TerritoryEntryBarProps {
  repName: string;
  onRepNameChange: (name: string) => void;
  territories: Territory[];
  selectedTerritoryId: string;
  onSelectTerritory: (territoryId: string) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  portfolioMetrics: PortfolioImpactMetrics;
  onRunTerritoryMaximize: () => void;
}

export const TerritoryEntryBar: React.FC<TerritoryEntryBarProps> = ({
  repName,
  onRepNameChange,
  territories,
  selectedTerritoryId,
  onSelectTerritory,
  searchQuery,
  onSearchQueryChange,
  portfolioMetrics,
  onRunTerritoryMaximize,
}) => {
  return (
    <section
      aria-label="Territory Context and Revenue Impact"
      className="bg-white border-b border-slate-200 px-5 lg:px-7 py-4"
    >
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        {/* Simple Input: Name + Territory + Quick Filter */}
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label htmlFor="rep-name-input" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Rep
            </label>
            <input
              id="rep-name-input"
              type="text"
              value={repName}
              onChange={(e) => onRepNameChange(e.target.value)}
              placeholder="Name"
              className="w-28 px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="territory-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Territory
            </label>
            <select
              id="territory-select"
              value={selectedTerritoryId}
              onChange={(e) => onSelectTerritory(e.target.value)}
              className="max-w-[190px] px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
            >
              {territories.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.region})
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Filter accounts in graph"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Filter..."
              className="w-28 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Immediate Outcome Strip: Goal 1 (With vs Without) + Goal 2 (Plans) + Primary Maximize CTA */}
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-4">
          <div className="flex items-center gap-3.5 text-xs whitespace-nowrap">
            <div>
              <div className="text-[11px] text-slate-500">Without Databook</div>
              <div className="font-mono tabular-nums text-xs font-medium text-slate-700 mt-0.5">
                ${portfolioMetrics.baselineTotalArr.toLocaleString()}K ARR
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <div className="text-[11px] text-slate-500">With Databook Path</div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-900">
                  ${portfolioMetrics.withDatabookTotalArr.toLocaleString()}K
                </span>
                <span className="font-mono tabular-nums text-[11px] font-medium text-emerald-700 inline-flex items-center">
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />+{portfolioMetrics.liftPct}%
                </span>
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
            <div className="hidden sm:block">
              <div className="text-[11px] text-slate-500">Reclaimed</div>
              <div className="font-mono tabular-nums text-xs font-medium text-slate-900 mt-0.5 inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
                {portfolioMetrics.disqualifiedHoursSaved}h/mo
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />
            <div className="hidden sm:block">
              <div className="text-[11px] text-slate-500">Plans</div>
              <div className="font-mono tabular-nums text-xs font-medium text-slate-900 mt-0.5">
                {portfolioMetrics.plansGenerated}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRunTerritoryMaximize}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            Maximize Revenue
          </button>
        </div>
      </div>
    </section>
  );
};
