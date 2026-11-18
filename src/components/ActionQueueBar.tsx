import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus } from 'lucide-react';
import { TodoItem } from '../types/gtm';

interface ActionQueueBarProps {
  todos: TodoItem[];
  onToggleTodo: (id: string) => void;
  onAddCustomTodo: (title: string, horizon: 'Today' | 'This Week') => void;
  onSelectAccount: (accountId: string) => void;
}

export const ActionQueueBar: React.FC<ActionQueueBarProps> = ({
  todos,
  onToggleTodo,
  onAddCustomTodo,
  onSelectAccount,
}) => {
  const [horizon, setHorizon] = useState<'Today' | 'This Week'>('Today');
  const [draftTitle, setDraftTitle] = useState('');

  const filteredTodos = todos.filter((t) =>
    horizon === 'Today' ? t.horizon === 'Today' : true
  );
  const completedCount = filteredTodos.filter((t) => t.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onAddCustomTodo(draftTitle.trim(), horizon);
    setDraftTitle('');
  };

  return (
    <section
      aria-label="Prioritized Action Plan"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Next-Best Execution Queue
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            <span className="font-mono tabular-nums text-slate-700 font-medium">
              {completedCount}/{filteredTodos.length}
            </span>{' '}
            completed · Ranked by ARR impact and MEDDPICC urgency
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
          role="group"
          aria-label="To-do time horizon"
        >
          {(['Today', 'This Week'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setHorizon(tab)}
              aria-pressed={horizon === tab}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                horizon === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bite-sized actionable list */}
      <ul className="divide-y divide-slate-100 max-h-[300px] overflow-y-auto">
        {filteredTodos.length === 0 ? (
          <li className="px-5 py-8 text-center text-xs text-slate-500">
            No actions scheduled for {horizon}. Run "Maximize Revenue" on an account or add a follow-up below.
          </li>
        ) : (
          filteredTodos.map((todo) => (
            <li
              key={todo.id}
              className={`px-5 py-3 flex items-start justify-between gap-4 transition-colors ${
                todo.completed ? 'bg-slate-50/70' : 'hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onToggleTodo(todo.id)}
                  aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
                  aria-pressed={todo.completed}
                  className="mt-0.5 text-slate-400 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  {todo.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <div
                    className={`text-sm font-medium leading-snug ${
                      todo.completed
                        ? 'line-through text-slate-400'
                        : 'text-slate-900'
                    }`}
                  >
                    {todo.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                    <button
                      type="button"
                      onClick={() => onSelectAccount(todo.accountId)}
                      className="font-medium text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                    >
                      {todo.accountName}
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>{todo.source}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        todo.priority === 'Critical'
                          ? 'text-rose-700 font-medium'
                          : todo.priority === 'High'
                            ? 'text-amber-700 font-medium'
                            : 'text-slate-600'
                      }
                    >
                      {todo.priority}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[360px]">{todo.rationale}</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <div className="font-mono tabular-nums text-xs font-semibold text-emerald-700">
                  +${todo.impactArr}K
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {todo.horizon}
                </div>
              </div>
            </li>
          ))
        )}
      </ul>

      {/* Quick Add Follow-up */}
      <form
        onSubmit={handleSubmit}
        className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center gap-2.5"
      >
        <input
          type="text"
          aria-label="Add custom follow-up action"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          placeholder={`Add ${horizon.toLowerCase()} action for selected account...`}
          className="flex-1 px-3 py-1.5 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Action
        </button>
      </form>
    </section>
  );
};
