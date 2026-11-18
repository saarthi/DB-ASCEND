import React from 'react';
import { ModelRoutingOption, RepSpendRecord } from '../types/gtm';
import { computeRepSpendMetrics } from '../utils/gtmEngine';

interface AdminSpendViewProps {
  repSpend: RepSpendRecord[];
  modelOptions: ModelRoutingOption[];
  activeReasoningModelId: string;
  onSelectReasoningModel: (modelId: string) => void;
  onChangeRepPooling: (
    repId: string,
    mode: RepSpendRecord['poolingMode']
  ) => void;
}

export const AdminSpendView: React.FC<AdminSpendViewProps> = ({
  repSpend,
  modelOptions,
  activeReasoningModelId,
  onSelectReasoningModel,
  onChangeRepPooling,
}) => {
  const summary = computeRepSpendMetrics(repSpend);
  const activeModel =
    modelOptions.find((m) => m.id === activeReasoningModelId) ?? modelOptions[0];

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-[1260px]">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-semibold text-slate-900 tracking-tight">
          Admin Governance: Token Spend & Model-Agnostic Routing
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Ensure Cost stays strictly below Revenue across every territory. Configure model-agnostic routing, token pooling, and knowledge-embedding grounding quality.
        </p>
      </div>

      {/* Cost < Revenue Top Telemetry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Monthly AI Token Spend</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            ${summary.totalCostUsd.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {summary.totalTokensM}M tokens across {repSpend.length} reps
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Pipeline Influenced</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-emerald-700 mt-1">
            ${summary.totalPipelineK.toLocaleString()}K
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {summary.totalPlans} actionable plans generated
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Cost-to-Pipeline Multiple</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-blue-700 mt-1">
            {summary.roiMultiple.toLocaleString()}x
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Cost strictly &lt; Revenue verified
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Embedding Grounding</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-slate-900 mt-1">
            {activeModel.embeddingGroundingScore}%
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {activeModel.label} active router
          </div>
        </div>
      </div>

      {/* Rep Token Spend & Pooling Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Token Spend & Pooling Allocation by Sales Rep
          </h2>
          <span className="text-xs text-slate-500">
            Live monthly metering
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-medium text-slate-500 bg-slate-50/70">
                <th className="py-2.5 px-5">Sales Rep</th>
                <th className="py-2.5 px-4">Territory</th>
                <th className="py-2.5 px-4 text-right">Plans</th>
                <th className="py-2.5 px-4 text-right">Tokens</th>
                <th className="py-2.5 px-4 text-right">Token Cost</th>
                <th className="py-2.5 px-4 text-right">Pipeline</th>
                <th className="py-2.5 px-5">Pooling Policy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {repSpend.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-5 font-medium text-slate-900">
                    {rep.repName}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {rep.territoryName}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {rep.plansGenerated}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {rep.tokensUsedM.toFixed(1)}M
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                    ${rep.tokenCostUsd}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                    ${rep.pipelineInfluencedK.toLocaleString()}K
                  </td>
                  <td className="py-3 px-5">
                    <select
                      aria-label={`Pooling policy for ${rep.repName}`}
                      value={rep.poolingMode}
                      onChange={(e) =>
                        onChangeRepPooling(
                          rep.id,
                          e.target.value as RepSpendRecord['poolingMode']
                        )
                      }
                      className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="Dedicated High-Reasoning">
                        Dedicated High-Reasoning
                      </option>
                      <option value="Shared Enterprise Pool">
                        Shared Enterprise Pool
                      </option>
                      <option value="Cost-Optimized Burst">
                        Cost-Optimized Burst
                      </option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Model-Agnostic Choices */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Model-Agnostic Reasoning Engine & Embedding Moat
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Switch primary Knowledge Graph & MEDDPICC reasoning weights across closed and open-weights providers without losing proprietary chunked relationships.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {modelOptions.map((model) => {
            const isActive = model.id === activeReasoningModelId;
            return (
              <div
                key={model.id}
                className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isActive ? 'bg-blue-50/40' : ''
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {model.label}
                    </span>
                    <span className="text-xs text-slate-500">
                      · {model.provider}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {model.taskFit}
                  </div>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <div className="text-right text-xs">
                    <div className="font-mono tabular-nums text-slate-900 font-medium">
                      ${model.costPer1MTokens.toFixed(2)} / 1M
                    </div>
                    <div className="font-mono tabular-nums text-[11px] text-slate-500">
                      {model.avgLatencySec}s latency · {model.embeddingGroundingScore}% grounded
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectReasoningModel(model.id)}
                    aria-pressed={isActive}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isActive ? 'Active Router' : 'Set Primary'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
