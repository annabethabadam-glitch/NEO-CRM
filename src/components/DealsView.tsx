import React, { useState } from 'react';
import { Plus, Search, Download } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { DEAL_STAGES, formatShortDate, formatUSD } from '../utils/format';

export const DealsView: React.FC<{
  onNewDeal: () => void;
  onEditDeal: (deal: { id: string; title: string; value: number; stage: string; contactId: string | null; priority: string; closeDate: string }) => void;
}> = ({ onNewDeal, onEditDeal }) => {
  const { deals, contacts, updateDeal, deleteDeal } = useCrm();
  const [search, setSearch] = useState('');

  const filtered = deals.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase()) ||
    d.value.toString().includes(search) ||
    d.stage.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <input
            type="text"
            className="neo-input"
            placeholder="Search deals by title, value, or stage…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={onNewDeal}
            className="neo-btn neo-btn-primary"
          >
            <Plus className="h-4 w-4" />
            New Deal
          </button>
          <button
            onClick={() => {}}
            className="neo-btn neo-btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
        <div className="text-xs text-[var(--neo-text-muted)]">
          {filtered.length} of {deals.length} deals
        </div>
      </div>

      {/* Kanban Board */}
      <div className="neo-card">
        <div className="neo-card-header">
          <h2 className="neo-card-title">Kanban Board</h2>
        </div>
        <div className="neo-card-body p-0">
          <div className="neo-kanban">
            {DEAL_STAGES.map((stage) => {
              const stageDeals = filtered.filter((d) => d.stage === stage);
              const total = stageDeals.reduce((sum, d) => sum + d.value, 0);
              const stageColors: Record<string, string> = {
                'New Lead': 'bg-gray-600/10 text-gray-400 border-gray-600/20',
                Qualified: 'bg-blue-600/10 text-blue-400 border-blue-600/20',
                'Proposal Sent': 'bg-purple-600/10 text-purple-400 border-purple-600/20',
                Negotiation: 'bg-amber-600/10 text-amber-400 border-amber-600/20',
                'Closed Won': 'bg-emerald-600/10 text-emerald-400 border-emerald-600/20',
                'Closed Lost': 'bg-gray-600/10 text-gray-400 border-gray-600/20',
              };
              return (
                <div key={stage} className="neo-kanban-stage">
                  <div className="neo-kanban-header">
                    <div className="flex items-center gap-2">
                      <span className="neo-kanban-title">{stage}</span>
                      <span className={`neo-pill ${stageColors[stage] || ''}`}>
                        {stageDeals.length}
                      </span>
                    </div>
                    <span className="neo-kanban-total tabular-nums">{formatUSD(total)}</span>
                  </div>
                  <div className="neo-kanban-cards">
                    {stageDeals.map((deal) => {
                      const contact = contacts.find((c) => c.id === deal.contactId);
                      return (
                        <div
                          key={deal.id}
                          onClick={() => onEditDeal(deal as never)}
                          className="neo-deal-card"
                        >
                          <span className="neo-deal-title">{deal.title}</span>
                          <span className="neo-deal-value">{formatUSD(deal.value)}</span>
                          <span className="neo-deal-meta">
                            {contact?.name || 'No contact'} •
                            {contact?.company ? contact.company + ' • ' : ''}
                            {formatShortDate(deal.closeDate)}
                          </span>
                        </div>
                      );
                    })}
                    {stageDeals.length === 0 && (
                      <div className="neo-deal-card" style={{ cursor: 'default', opacity: 0.6 }}>
                        <span className="neo-cell-meta">No deals</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* List View */}
      <div className="neo-card">
        <div className="neo-card-header">
          <h2 className="neo-card-title">Deal List</h2>
        </div>
        <div className="neo-card-body p-0">
          <table className="neo-table">
            <thead>
              <tr>
                <th style={{ width: '26%' }}>Title</th>
                <th style={{ width: '14%' }}>Value (USD $)</th>
                <th style={{ width: '16%' }}>Stage</th>
                <th style={{ width: '14%' }}>Priority</th>
                <th style={{ width: '16%' }}>Contact / Company</th>
                <th style={{ width: '14%' }}>Close Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((deal) => {
                const contact = contacts.find((c) => c.id === deal.contactId);
                return (
                  <tr key={deal.id}>
                    <td>
                      <span className="neo-cell-title">{deal.title}</span>
                    </td>
                    <td className="neo-cell-usd">{formatUSD(deal.value)}</td>
                    <td>
                      <span className={`neo-pill ${stagePill(deal.stage)}`}>{deal.stage}</span>
                    </td>
                    <td>
                      <span className={`neo-pill ${priorityPill(deal.priority)}`}>{deal.priority}</span>
                    </td>
                    <td>
                      <span className="neo-cell-title">{contact?.name || 'No contact'}</span>
                      <span className="neo-cell-meta">{contact?.company || ''}</span>
                    </td>
                    <td className="neo-cell-meta">{formatShortDate(deal.closeDate)}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-xs text-[var(--neo-text-muted)]">
                    No deals found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

function stagePill(stage: string): string {
  const map: Record<string, string> = {
    'New Lead': 'neo-pill-new',
    Qualified: 'neo-pill-qualified',
    'Proposal Sent': 'neo-pill-proposal',
    Negotiation: 'neo-pill-negotiation',
    'Closed Won': 'neo-pill-won',
    'Closed Lost': 'neo-pill-lost',
  };
  return map[stage] || 'neo-pill-new';
}

function priorityPill(priority: string): string {
  const map: Record<string, string> = {
    High: 'neo-priority-high',
    Medium: 'neo-priority-medium',
    Low: 'neo-priority-low',
  };
  return map[priority] || 'neo-priority-medium';
}
