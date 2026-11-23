import { useMemo, useState } from 'react';
import {
  ASCEND_BENCHMARKS_BY_TERRITORY,
  DISCOVERED_EXEC_EMAIL_CHECKINS,
  INITIAL_ACCOUNTS,
  INITIAL_BRIDGES,
  INITIAL_EXEC_CHECKINS,
  INITIAL_ORG_MANDATES,
  INITIAL_REP_SPEND,
  INITIAL_SIGNAL_NOTES,
  INITIAL_TODOS,
  MODEL_ROUTING_OPTIONS,
  TERRITORIES,
} from './data/seedData';
import {
  Account,
  ExecutiveCheckIn,
  MaximizeRevenueResult,
  MeddpiccKey,
  OrgMandateId,
  OrgMandateItem,
  PillarStatus,
  RepSpendRecord,
  SignalNote,
  TodoItem,
  TwoDegreeBridge,
  WorkspaceTab,
} from './types/gtm';
import {
  buildAscendAgents,
  buildMorningSlackDigest,
  computeAscendGoalProgress,
  computeOrgHabitScore,
  computePortfolioImpact,
  rankAccountsByPriority,
  scanExecEmailForSilentLoops,
  simulateRevenueMaximization,
} from './utils/gtmEngine';
import { SidebarNav } from './components/SidebarNav';
import { TerritoryEntryBar } from './components/TerritoryEntryBar';
import { KnowledgeGraphCanvas } from './components/KnowledgeGraphCanvas';
import { AccountStrategyPanel } from './components/AccountStrategyPanel';
import { ActionQueueBar } from './components/ActionQueueBar';
import { TwoDegreeImpactView } from './components/TwoDegreeImpactView';
import { ExecutiveBriefsView } from './components/ExecutiveBriefsView';
import { AdminSpendView } from './components/AdminSpendView';
import { AscendDailyView } from './components/AscendDailyView';
import { AscendAdoptionView } from './components/AscendAdoptionView';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('ascend');
  const [selectedTerritoryId, setSelectedTerritoryId] = useState<string>(
    TERRITORIES[0].id
  );
  const [repName, setRepName] = useState<string>(TERRITORIES[0].defaultRepName);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    INITIAL_ACCOUNTS[0].id
  );
  const [selectedStakeholderId, setSelectedStakeholderId] = useState<
    string | null
  >(null);

  const [todos, setTodos] = useState<TodoItem[]>(INITIAL_TODOS);
  const [signalNotes, setSignalNotes] =
    useState<SignalNote[]>(INITIAL_SIGNAL_NOTES);
  const [bridges, setBridges] = useState<TwoDegreeBridge[]>(INITIAL_BRIDGES);
  const [anchorAccountId, setAnchorAccountId] = useState<string>(
    INITIAL_ACCOUNTS[0].id
  );
  const [execCheckIns, setExecCheckIns] = useState<ExecutiveCheckIn[]>(
    INITIAL_EXEC_CHECKINS
  );
  const [emailScanCompleted, setEmailScanCompleted] = useState<boolean>(false);
  const [repSpend, setRepSpend] = useState<RepSpendRecord[]>(INITIAL_REP_SPEND);
  const [activeReasoningModelId, setActiveReasoningModelId] =
    useState<string>('mod-gemini-pro');
  const [plansBonus, setPlansBonus] = useState<number>(0);
  const [mandates, setMandates] = useState<OrgMandateItem[]>(INITIAL_ORG_MANDATES);
  const [slackAutoEnabled, setSlackAutoEnabled] = useState<boolean>(true);
  const [lastSlackSentLabel, setLastSlackSentLabel] = useState<string>('Today · 7:30 AM PT');
  const [lastAgentRunLabel, setLastAgentRunLabel] = useState<string>('7:15 AM PT');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  const selectedTerritory =
    TERRITORIES.find((t) => t.id === selectedTerritoryId) ?? TERRITORIES[0];

  const territoryAccounts = useMemo(() => {
    const inTerritory = accounts.filter(
      (a) => a.territoryId === selectedTerritoryId
    );
    return rankAccountsByPriority(inTerritory);
  }, [accounts, selectedTerritoryId]);

  const filteredGraphAccounts = useMemo(() => {
    if (!searchQuery.trim()) return territoryAccounts;
    const q = searchQuery.toLowerCase();
    return territoryAccounts.filter(
      (a) =>
        a.name.toLowerCase().includes(q) || a.ticker.toLowerCase().includes(q)
    );
  }, [territoryAccounts, searchQuery]);

  const selectedAccount =
    territoryAccounts.find((a) => a.id === selectedAccountId) ??
    territoryAccounts[0] ??
    accounts[0];

  const portfolioMetrics = useMemo(
    () => computePortfolioImpact(territoryAccounts, plansBonus),
    [territoryAccounts, plansBonus]
  );

  const ascendBenchmark =
    ASCEND_BENCHMARKS_BY_TERRITORY[selectedTerritory.id] ??
    ASCEND_BENCHMARKS_BY_TERRITORY['terr-west'];

  const ascendGoals = useMemo(
    () =>
      computeAscendGoalProgress(
        repName,
        selectedTerritory,
        territoryAccounts,
        todos,
        ascendBenchmark
      ),
    [repName, selectedTerritory, territoryAccounts, todos, ascendBenchmark]
  );

  const ascendAgents = useMemo(
    () =>
      buildAscendAgents(
        ascendGoals,
        territoryAccounts,
        signalNotes,
        todos,
        execCheckIns,
        lastAgentRunLabel
      ),
    [
      ascendGoals,
      territoryAccounts,
      signalNotes,
      todos,
      execCheckIns,
      lastAgentRunLabel,
    ]
  );

  const slackDigest = useMemo(
    () => buildMorningSlackDigest(repName, ascendGoals, todos, mandates),
    [repName, ascendGoals, todos, mandates]
  );

  const habitMetrics = useMemo(
    () => computeOrgHabitScore(ascendAgents, mandates, todos, plansBonus),
    [ascendAgents, mandates, todos, plansBonus]
  );

  const notify = (msg: string) => {
    setFeedbackNotice(msg);
  };

  const handleSelectTerritory = (territoryId: string) => {
    setSelectedTerritoryId(territoryId);
    const terr = TERRITORIES.find((t) => t.id === territoryId);
    if (terr) {
      setRepName(terr.defaultRepName);
    }
    const firstInTerr = rankAccountsByPriority(
      accounts.filter((a) => a.territoryId === territoryId)
    )[0];
    if (firstInTerr) {
      setSelectedAccountId(firstInTerr.id);
      setAnchorAccountId(firstInTerr.id);
      setSelectedStakeholderId(null);
    }
    setSearchQuery('');
  };

  const handleCycleMeddpiccPillar = (
    accountId: string,
    pillarKey: MeddpiccKey
  ) => {
    const nextOrder: Record<PillarStatus, PillarStatus> = {
      Missing: 'Partial',
      Partial: 'Verified',
      Verified: 'Missing',
    };
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== accountId) return acc;
        return {
          ...acc,
          meddpicc: acc.meddpicc.map((p) =>
            p.key === pillarKey
              ? {
                  ...p,
                  status: nextOrder[p.status],
                  lastUpdated: 'Just now',
                }
              : p
          ),
        };
      })
    );
  };

  const handleDisqualifyAccount = (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, status: 'Nurturing' } : acc
      )
    );
    const sim = simulateRevenueMaximization(target, 'Disqualify & Reallocate');
    setTodos((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const newOnes = sim.generatedTodos.filter((t) => !existingIds.has(t.id));
      return [...newOnes, ...prev];
    });
    setPlansBonus((n) => n + 1);
    notify(
      `${target.name} moved to automated nurture. Reallocated ${sim.hoursReallocated}h/mo to top territory deals.`
    );
  };

  const handleApplyMaximizeTodos = (result: MaximizeRevenueResult) => {
    setTodos((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const fresh = result.generatedTodos.filter((t) => !existingIds.has(t.id));
      return [...fresh, ...prev];
    });
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === result.accountId
          ? {
              ...acc,
              projectedArr: Math.max(acc.projectedArr, result.maximizedArr),
            }
          : acc
      )
    );
    setPlansBonus((n) => n + 1);
    const accName =
      accounts.find((a) => a.id === result.accountId)?.name ?? 'Account';
    notify(
      `Committed ${result.generatedTodos.length} revenue-maximizing actions for ${accName} (+$${result.arrDelta}K path).`
    );
  };

  const handleRunTerritoryMaximize = () => {
    const topAccount = territoryAccounts[0];
    if (!topAccount) return;
    const sim = simulateRevenueMaximization(
      topAccount,
      'Multi-Year Use Case Stack'
    );
    handleApplyMaximizeTodos(sim);
    setSelectedAccountId(topAccount.id);
  };

  const handleToggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAddCustomTodo = (
    title: string,
    horizon: 'Today' | 'This Week'
  ) => {
    const newItem: TodoItem = {
      id: `todo-custom-${Date.now()}`,
      accountId: selectedAccount.id,
      accountName: selectedAccount.name,
      title,
      rationale: 'Added manually from Territory Command.',
      horizon,
      impactArr: 75,
      priority: 'High',
      source: 'MEDDPICC',
      completed: false,
    };
    setTodos((prev) => [newItem, ...prev]);
  };

  const handleAddSignalNote = (note: SignalNote) => {
    setSignalNotes((prev) => [note, ...prev]);
  };

  const handleResolveSignalNote = (
    noteId: string,
    status: 'Approved' | 'Dismissed'
  ) => {
    const note = signalNotes.find((n) => n.id === noteId);
    setSignalNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, approvalStatus: status } : n))
    );

    if (status === 'Approved' && note) {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== note.accountId) return acc;
          return {
            ...acc,
            projectedArr: acc.projectedArr + 45,
            meddpicc: acc.meddpicc.map((p) =>
              note.detectedPillars.includes(p.key)
                ? {
                    ...p,
                    status: 'Verified',
                    evidence: note.enhancedSummary,
                    lastUpdated: 'Just now',
                  }
                : p
            ),
          };
        })
      );
      notify(
        `HITL approved: synced ${note.detectedPillars.length || 1} MEDDPICC update(s) to CRM.`
      );
    }
  };

  const handleQueueBridgeIntro = (bridgeId: string) => {
    const bridge = bridges.find((b) => b.id === bridgeId);
    if (!bridge || bridge.queued) return;

    const anchorName =
      accounts.find((a) => a.id === bridge.anchorAccountId)?.name ?? 'Anchor';
    const partnerName =
      accounts.find((a) => a.id === bridge.partnerAccountId)?.name ?? 'Partner';

    setBridges((prev) =>
      prev.map((b) => (b.id === bridgeId ? { ...b, queued: true } : b))
    );

    const newTodo: TodoItem = {
      id: `todo-bridge-${bridge.id}`,
      accountId: bridge.anchorAccountId,
      accountName: `${anchorName} × ${partnerName}`,
      title: `Facilitate 2-degree intro: ${bridge.jointUseCase}`,
      rationale: bridge.recommendedIntro,
      horizon: 'Today',
      impactArr: bridge.revenueShareEstimate,
      priority: 'High',
      source: '2-Degree Bridge',
      completed: false,
    };
    setTodos((prev) => [newTodo, ...prev]);
    setPlansBonus((n) => n + 1);
    notify(
      `Queued 2-Degree bridge (${anchorName} × ${partnerName}) to Today's Action Queue.`
    );
  };

  const handleScanExecEmail = () => {
    const discovered = scanExecEmailForSilentLoops(
      execCheckIns,
      DISCOVERED_EXEC_EMAIL_CHECKINS
    );
    if (discovered.length > 0) {
      setExecCheckIns((prev) => [...discovered, ...prev]);
      notify(
        `Scanned exec email + calendar: surfaced ${discovered.length} silent customer follow-ups (${discovered.map((d) => d.accountName).join(', ')}) in Personalized Exec CRM.`
      );
    }
    setEmailScanCompleted(true);
  };

  const handleNudgeRepForExec = (id: string) => {
    const item = execCheckIns.find((c) => c.id === id);
    if (!item) return;

    setExecCheckIns((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, crmLoopStatus: 'Rep Nudged' } : c
      )
    );

    const todoId = `todo-exec-nudge-${item.id}`;
    setTodos((prev) => {
      if (prev.some((t) => t.id === todoId)) return prev;
      const newTodo: TodoItem = {
        id: todoId,
        accountId: item.accountId,
        accountName: item.accountName,
        title: `Update ${item.execName} on ${item.accountName} post-meeting loop (${item.daysSinceExecTouch}d gap)`,
        rationale: item.execEmailSignal,
        horizon: 'Today',
        impactArr: item.interventionImpactArr,
        priority: 'Critical',
        source: 'Exec Check-In',
        completed: false,
      };
      return [newTodo, ...prev];
    });
    setPlansBonus((n) => n + 1);
    notify(
      `Nudged ${item.repOwner} and added a Critical Today task for ${item.accountName} (${item.execPersona} loop closure).`
    );
  };

  const handleApproveDispatchExec = (
    id: string,
    editedSubject: string,
    editedBody: string
  ) => {
    const item = execCheckIns.find((c) => c.id === id);
    setExecCheckIns((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              agentDraftEmailSubject: editedSubject,
              agentDraftBody: editedBody,
              hitlStatus: 'Dispatched',
              crmLoopStatus: 'Closed Loop',
              daysSinceExecTouch: 0,
            }
          : c
      )
    );
    if (item) {
      notify(
        `Dispatched ${item.execPersona} follow-up for ${item.accountName} and closed the Personalized Exec CRM loop.`
      );
    }
  };

  const handleDismissExec = (id: string) => {
    setExecCheckIns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, hitlStatus: 'Dismissed' } : c))
    );
  };

  const handleChangeRepPooling = (
    repId: string,
    mode: RepSpendRecord['poolingMode']
  ) => {
    setRepSpend((prev) =>
      prev.map((r) => {
        if (r.id !== repId) return r;
        const costMultiplier =
          mode === 'Cost-Optimized Burst'
            ? 0.65
            : mode === 'Shared Enterprise Pool'
              ? 0.85
              : 1.15;
        return {
          ...r,
          poolingMode: mode,
          tokenCostUsd: Math.max(8, Math.round(r.tokenCostUsd * costMultiplier)),
        };
      })
    );
  };

  const handleToggleMandate = (id: OrgMandateId) => {
    setMandates((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enforced: !m.enforced } : m))
    );
  };

  const handleRunAgentCycle = () => {
    setLastAgentRunLabel('Just now');
    const topAccount = territoryAccounts[0];
    if (topAccount) {
      const sim = simulateRevenueMaximization(
        topAccount,
        'Multi-Year Use Case Stack'
      );
      setTodos((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const fresh = sim.generatedTodos.filter((t) => !existingIds.has(t.id));
        return [...fresh, ...prev];
      });
    }
    notify(
      'DB_ASCEND ran all 4 AI agents (Goal, Signal, Strategy, Execution) and refreshed Today’s gap-closing queue.'
    );
  };

  const handleSendSlackDigest = () => {
    setLastSlackSentLabel('Just now');
    notify(
      `Sent DB_ASCEND morning ARR brief to ${slackDigest.channel} (My ARR ${ascendGoals.levels[0].attainmentPct}% · #1 Action: ${slackDigest.topActionAccount} +$${slackDigest.topActionImpactK}K).`
    );
  };

  const handleNavigateFromAscend = (tab: WorkspaceTab, accountId?: string) => {
    if (accountId) {
      const found = accounts.find((a) => a.id === accountId);
      if (found) {
        setSelectedTerritoryId(found.territoryId);
        setSelectedAccountId(found.id);
      }
    }
    setActiveTab(tab);
  };

  const handleOptimizeRevenueFromAscend = () => {
    const topAccount = territoryAccounts[0];
    if (topAccount) {
      setSelectedAccountId(topAccount.id);
    }
    setActiveTab('command');
  };

  const pendingTodosCount = todos.filter((t) => !t.completed).length;
  const pendingExecHitlCount = execCheckIns.filter(
    (c) => c.hitlStatus === 'Pending HITL'
  ).length;
  const pendingBridgeCount = bridges.filter((b) => !b.queued).length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      <SidebarNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        repName={repName}
        territoryName={selectedTerritory.name}
        pendingTodosCount={pendingTodosCount}
        pendingExecHitlCount={pendingExecHitlCount}
        pendingBridgeCount={pendingBridgeCount}
      />

      <main className="flex-1 min-w-0 flex flex-col">
        {feedbackNotice && (
          <div
            role="status"
            aria-live="polite"
            className="bg-slate-900 text-slate-100 px-5 lg:px-7 py-2 text-xs flex items-center justify-between gap-4"
          >
            <span>{feedbackNotice}</span>
            <button
              type="button"
              onClick={() => setFeedbackNotice(null)}
              className="text-slate-400 hover:text-white font-medium shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'ascend' && (
          <AscendDailyView
            repName={repName}
            onRepNameChange={setRepName}
            territories={TERRITORIES}
            selectedTerritoryId={selectedTerritoryId}
            onSelectTerritory={handleSelectTerritory}
            goals={ascendGoals}
            onSendSlackDigest={handleSendSlackDigest}
            onOptimizeRevenue={handleOptimizeRevenueFromAscend}
            onNavigateTab={handleNavigateFromAscend}
          />
        )}

        {activeTab === 'command' && (
          <>
            <TerritoryEntryBar
              repName={repName}
              onRepNameChange={setRepName}
              territories={TERRITORIES}
              selectedTerritoryId={selectedTerritoryId}
              onSelectTerritory={handleSelectTerritory}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              portfolioMetrics={portfolioMetrics}
              onRunTerritoryMaximize={handleRunTerritoryMaximize}
            />

            <div className="p-5 lg:p-7 space-y-6 flex-1">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7 space-y-6">
                  <KnowledgeGraphCanvas
                    repName={repName}
                    territoryName={selectedTerritory.name}
                    accounts={filteredGraphAccounts}
                    selectedAccountId={selectedAccount.id}
                    onSelectAccount={setSelectedAccountId}
                    selectedStakeholderId={selectedStakeholderId}
                    onSelectStakeholder={setSelectedStakeholderId}
                  />

                  <ActionQueueBar
                    todos={todos}
                    onToggleTodo={handleToggleTodo}
                    onAddCustomTodo={handleAddCustomTodo}
                    onSelectAccount={(accId) => {
                      const found = accounts.find((a) => a.id === accId);
                      if (found) {
                        setSelectedTerritoryId(found.territoryId);
                        setSelectedAccountId(found.id);
                      }
                    }}
                  />
                </div>

                <div className="xl:col-span-5">
                  <AccountStrategyPanel
                    account={selectedAccount}
                    signalNotes={signalNotes}
                    onCycleMeddpiccPillar={handleCycleMeddpiccPillar}
                    onApplyMaximizeTodos={handleApplyMaximizeTodos}
                    onDisqualifyAccount={handleDisqualifyAccount}
                    onAddSignalNote={handleAddSignalNote}
                    onResolveSignalNote={handleResolveSignalNote}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'two-degree' && (
          <TwoDegreeImpactView
            accounts={accounts}
            anchorAccountId={anchorAccountId}
            onSelectAnchorAccount={setAnchorAccountId}
            bridges={bridges}
            onQueueBridgeIntro={handleQueueBridgeIntro}
          />
        )}

        {activeTab === 'executive' && (
          <ExecutiveBriefsView
            checkIns={execCheckIns}
            emailScanCompleted={emailScanCompleted}
            onScanExecEmail={handleScanExecEmail}
            onNudgeRep={handleNudgeRepForExec}
            onApproveDispatch={handleApproveDispatchExec}
            onDismissCheckIn={handleDismissExec}
          />
        )}

        {activeTab === 'adoption' && (
          <AscendAdoptionView
            agents={ascendAgents}
            mandates={mandates}
            todos={todos}
            slackDigest={slackDigest}
            slackAutoEnabled={slackAutoEnabled}
            lastSlackSentLabel={lastSlackSentLabel}
            lastAgentRunLabel={lastAgentRunLabel}
            habitMetrics={habitMetrics}
            onToggleSlackAuto={() => setSlackAutoEnabled((v) => !v)}
            onSendSlackDigest={handleSendSlackDigest}
            onRunAgentCycle={handleRunAgentCycle}
            onToggleMandate={handleToggleMandate}
            onNavigateTab={handleNavigateFromAscend}
          />
        )}

        {activeTab === 'admin' && (
          <AdminSpendView
            repSpend={repSpend}
            modelOptions={MODEL_ROUTING_OPTIONS}
            activeReasoningModelId={activeReasoningModelId}
            onSelectReasoningModel={setActiveReasoningModelId}
            onChangeRepPooling={handleChangeRepPooling}
          />
        )}
      </main>
    </div>
  );
}
