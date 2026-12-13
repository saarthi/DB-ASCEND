import React from 'react';
import {
  Bot,
  Target,
  Network,
  GitFork,
  Briefcase,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { WorkspaceTab } from '../types/gtm';

interface SidebarNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  repName: string;
  territoryName: string;
  pendingTodosCount: number;
  pendingExecHitlCount: number;
  pendingBridgeCount: number;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  onSelectTab,
  repName,
  territoryName,
  pendingTodosCount,
  pendingExecHitlCount,
  pendingBridgeCount,
}) => {
  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    shortDesc: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    {
      id: 'ascend',
      label: 'DB_ASCEND',
      shortDesc: 'Goal & gap overview',
      icon: Target,
    },
    {
      id: 'command',
      label: 'Revenue & Accounts',
      shortDesc: 'Optimization paths & graph',
      icon: Network,
      count: pendingTodosCount > 0 ? pendingTodosCount : undefined,
    },
    {
      id: 'two-degree',
      label: '2-Degree Impact',
      shortDesc: 'Cross-account bridges',
      icon: GitFork,
      count: pendingBridgeCount > 0 ? pendingBridgeCount : undefined,
    },
    {
      id: 'executive',
      label: 'Executive Briefs',
      shortDesc: 'C-Suite HITL follow-ups',
      icon: Briefcase,
      count: pendingExecHitlCount > 0 ? pendingExecHitlCount : undefined,
    },
    {
      id: 'adoption',
      label: 'Agents & Mandates',
      shortDesc: 'Tech loop, Slack & org habits',
      icon: Bot,
    },
    {
      id: 'admin',
      label: 'Admin & Spend',
      shortDesc: 'Models & Cost < Rev',
      icon: SlidersHorizontal,
    },
  ];

  return (
    <aside
      aria-label="Primary Workspace Navigation"
      className="w-full md:w-[228px] shrink-0 bg-[#0F172A] text-slate-100 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800"
    >
      <div className="p-4 md:p-5">
        <div className="flex items-center justify-between md:justify-start gap-3 mb-4 md:mb-7">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <span className="font-display text-sm font-semibold tracking-tight text-white whitespace-nowrap">
              Sales GTM Agent
            </span>
          </div>
          <span className="md:hidden text-xs text-slate-400 truncate max-w-[160px]">
            {repName} · {territoryName}
          </span>
        </div>

        <nav className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-1 gap-1.5" role="tablist" aria-label="Sales GTM Agent modules">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab(item.id)}
                className={`group w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium leading-tight whitespace-nowrap truncate">
                      {item.label}
                    </div>
                    <div
                      className={`hidden md:block text-[11px] leading-tight mt-0.5 truncate ${
                        isActive ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {item.shortDesc}
                    </div>
                  </div>
                </div>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono tabular-nums text-[11px] font-medium shrink-0 ${
                      isActive ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden md:block p-5 border-t border-slate-800/90">
        <div className="text-xs font-medium text-white truncate">{repName}</div>
        <div className="text-[11px] text-slate-400 mt-0.5 truncate">{territoryName}</div>
        <div className="mt-3 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
          <span>CRM Sync</span>
          <span className="font-mono text-slate-200">SFDC · Live</span>
        </div>
      </div>
    </aside>
  );
};
