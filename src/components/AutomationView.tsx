import React from 'react';
import { Plus, Zap, Play, Trash2 } from 'lucide-react';
import { useCrm } from '../context/CrmContext';

export const AutomationView: React.FC<{ onNewRule: () => void }> = ({ onNewRule }) => {
  const { automations, toggleAutomation, deleteAutomationRule, runStaleSweep, testAutomationRule } = useCrm();

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={onNewRule} className="neo-btn neo-btn-primary">
            <Plus className="h-4 w-4" />
            New Rule
          </button>
          <button onClick={runStaleSweep} className="neo-btn neo-btn-secondary">
            <Zap className="h-4 w-4" />
            Run Stale Sweep
          </button>
        </div>
        <div className="text-xs text-[var(--neo-text-muted)]">
          {automations.length} rules • {automations.filter((r) => r.enabled).length} active
        </div>
      </div>

      {/* Rules List */}
      <div className="neo-card">
        <div className="neo-card-header">
          <h2 className="neo-card-title">Automation Rules</h2>
        </div>
        <div className="neo-card-body p-0">
          <table className="neo-table">
            <thead>
              <tr>
                <th style={{ width: '26%' }}>Rule</th>
                <th style={{ width: '34%' }}>Description</th>
                <th style={{ width: '14%' }}>Trigger</th>
                <th style={{ width: '10%' }}>Status</th>
                <th style={{ width: '10%' }}>Runs</th>
                <th style={{ width: '6%' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {automations.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <span className="neo-cell-title">{rule.name}</span>
                  </td>
                  <td className="neo-cell-meta">{rule.description}</td>
                  <td className="neo-cell-meta">{rule.trigger.replace(/_/g, ' ')}</td>
                  <td>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={() => toggleAutomation(rule.id)}
                        className="neo-checkbox"
                      />
                      <span className="text-xs font-medium">
                        {rule.enabled ? 'Enabled' : 'Paused'}
                      </span>
                    </label>
                  </td>
                  <td className="neo-cell-meta tabular-nums">{rule.runsCount}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => testAutomationRule(rule.id)}
                        className="neo-btn neo-btn-ghost neo-btn-sm"
                        title="Test Run"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteAutomationRule(rule.id)}
                        className="neo-btn neo-btn-ghost neo-btn-sm neo-btn-danger"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {automations.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-xs text-[var(--neo-text-muted)]">
                    No automation rules configured.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Execution Log */}
      <div className="neo-card">
        <div className="neo-card-header">
          <h2 className="neo-card-title">Execution Log</h2>
        </div>
        <div className="neo-card-body">
          <div className="max-h-64 overflow-y-auto font-mono text-xs text-[var(--neo-text-secondary)] space-y-1 bg-[var(--neo-surface-hover)] border border-[var(--neo-border)] rounded-md p-3">
            {automations.flatMap((r) => {
              const count = r.runsCount;
              return count > 0 ? [`${r.name}: ${count} execution(s)`] : [];
            }).slice(-10).map((log, i) => (
              <div key={i}>{log}</div>
            ))}
            {automations.every((r) => r.runsCount === 0) && (
              <div className="text-xs text-[var(--neo-text-muted)]">No executions yet. Run a rule to see activity here.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
