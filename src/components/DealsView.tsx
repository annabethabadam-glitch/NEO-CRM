import React, { useState } from 'react';
import {
  Calendar,
  ChevronRight,
  Columns3,
  Download,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { Deal, DealStage } from '../types/crm';
import { DEAL_STAGES, formatShortDate, formatUSD } from '../utils/format';
import { downloadDealsCsv } from '../utils/csv';

interface DealsViewProps {
  onNewDeal: () => void;
  onEditDeal: (deal: Deal) => void;
}

const STAGE_ACCENTS: Record<DealStage, string> = {
  'New Lead': 'from-sky-400/20 to-sky-500/5 border-sky-400/30',
  Qualified: 'from-indigo-400/20 to-indigo-500/5 border-indigo-400/30',
  'Proposal Sent': 'from-violet-400/20 to-violet-500/5 border-violet-400/30',
  Negotiation: 'from-amber-400/20 to-amber-500/5 border-amber-400/30',
  'Closed Won': 'from-emerald-400/25 to-emerald-500/5 border-emerald-400/35',
  'Closed Lost': 'from-rose-400/15 to-rose-500/5 border-rose-400/25',
};

export const DealsView: React.FC<DealsViewProps> = ({ onNewDeal, onEditDeal }) => {
  const { deals, contacts, moveDealStage, deleteDeal, openPipelineValue, closedWonValue } =
    useCrm();
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [query, setQuery] = useState('');
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<DealStage | null>(null);

  const filteredDeals = deals.filter((d) => {
    const contact = contacts.find((c) => c.id === d.contactId);
    const haystack = `${d.title} ${contact?.name || ''} ${contact?.company || ''} ${d.stage}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  const advanceStage = (deal: Deal) => {
    const idx = DEAL_STAGES.indexOf(deal.stage);
    if (idx >= 0 && idx < DEAL_STAGES.length - 2) {
      moveDealStage(deal.id, DEAL_STAGES[idx + 1]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="liquid-glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Deals Pipeline ($)</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Open:{' '}
              <span className="tabular-nums font-semibold text-sky-300">
                {formatUSD(openPipelineValue)}
              </span>{' '}
              • Won:{' '}
              <span className="tabular-nums font-semibold text-emerald-400">
                {formatUSD(closedWonValue)}
              </span>{' '}
              • Drag cards or tap stage to move
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search deals..."
                className="glass-input w-full rounded-2xl py-2 pr-3 pl-8 text-xs"
              />
            </div>

            <div className="flex rounded-2xl bg-white/10 p-1">
              <button
                onClick={() => setViewMode('board')}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'board' ? 'bg-white/20 text-white shadow' : 'text-[var(--text-muted)]'
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" /> Board
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'list' ? 'bg-white/20 text-white shadow' : 'text-[var(--text-muted)]'
                }`}
              >
                <List className="h-3.5 w-3.5" /> List
              </button>
            </div>

            <button
              onClick={() => downloadDealsCsv(deals, contacts)}
              title="Export Deals CSV"
              className="liquid-glass liquid-glass-interactive inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              onClick={onNewDeal}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/20 hover:brightness-110 active:scale-95"
            >
              <Plus className="h-4 w-4" /> New Deal
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'board' ? (
        <div className="flex gap-3.5 overflow-x-auto pb-4">
          {DEAL_STAGES.map((stage) => {
            const stageDeals = filteredDeals.filter((d) => d.stage === stage);
            const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0);
            const isDropTarget = dragOverStage === stage;

            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  if (draggedDealId) {
                    moveDealStage(draggedDealId, stage);
                    setDraggedDealId(null);
                  }
                }}
                className={`liquid-glass flex min-w-[270px] flex-1 flex-col rounded-3xl p-3.5 transition ${
                  isDropTarget ? 'ring-2 ring-sky-400/70' : ''
                }`}
              >
                <div
                  className={`mb-3 rounded-2xl border bg-gradient-to-br p-3 ${STAGE_ACCENTS[stage]}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-tight">{stage}</span>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                      {stageDeals.length}
                    </span>
                  </div>
                  <p className="tabular-nums mt-1 text-sm font-bold">{formatUSD(stageTotal)}</p>
                </div>

                <div className="flex flex-1 flex-col gap-2.5">
                  {stageDeals.map((deal) => {
                    const contact = contacts.find((c) => c.id === deal.contactId);
                    const canAdvance =
                      stage !== 'Closed Won' && stage !== 'Closed Lost';

                    return (
                      <div
                        key={deal.id}
                        draggable
                        onDragStart={() => setDraggedDealId(deal.id)}
                        onDragEnd={() => {
                          setDraggedDealId(null);
                          setDragOverStage(null);
                        }}
                        className="liquid-glass liquid-glass-interactive cursor-grab rounded-2xl p-3.5 active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold leading-snug">{deal.title}</h3>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              deal.priority === 'High'
                                ? 'bg-rose-500/20 text-rose-300'
                                : deal.priority === 'Medium'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-slate-500/20 text-slate-300'
                            }`}
                          >
                            {deal.priority}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-[var(--text-secondary)]">
                          {contact ? `${contact.name} • ${contact.company}` : 'Unassigned'}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="tabular-nums text-base font-bold text-sky-300">
                            {formatUSD(deal.value)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                            <Calendar className="h-3 w-3" />
                            {formatShortDate(deal.closeDate)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-white/10 pt-2.5">
                          <select
                            aria-label={`Change stage for ${deal.title}`}
                            value={deal.stage}
                            onChange={(e) => moveDealStage(deal.id, e.target.value as DealStage)}
                            className="glass-input max-w-[130px] rounded-xl px-2 py-1 text-[11px]"
                          >
                            {DEAL_STAGES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center gap-1">
                            {canAdvance && (
                              <button
                                onClick={() => advanceStage(deal)}
                                title="Advance to next stage"
                                className="rounded-xl bg-sky-500/20 p-1.5 text-sky-300 hover:bg-sky-500/30"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => onEditDeal(deal)}
                              title="Edit deal"
                              className="rounded-xl bg-white/10 p-1.5 hover:bg-white/20"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => deleteDeal(deal.id)}
                              title="Delete deal"
                              className="rounded-xl bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {stageDeals.length === 0 && (
                    <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-white/15 py-8 text-center text-xs text-[var(--text-muted)]">
                      Drop deal here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="liquid-glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3.5">Deal</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Stage</th>
                  <th className="px-4 py-3.5">Value ($)</th>
                  <th className="px-4 py-3.5">Close Date</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredDeals.map((deal) => {
                  const contact = contacts.find((c) => c.id === deal.contactId);
                  return (
                    <tr key={deal.id} className="transition hover:bg-white/5">
                      <td className="px-4 py-3 font-semibold">{deal.title}</td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {contact ? `${contact.name} (${contact.company})` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={deal.stage}
                          onChange={(e) => moveDealStage(deal.id, e.target.value as DealStage)}
                          className="glass-input rounded-xl px-2.5 py-1 text-xs"
                        >
                          {DEAL_STAGES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="tabular-nums px-4 py-3 font-bold text-sky-300">
                        {formatUSD(deal.value)}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">
                        {formatShortDate(deal.closeDate)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => onEditDeal(deal)}
                            className="rounded-xl bg-white/10 p-1.5 hover:bg-white/20"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => deleteDeal(deal.id)}
                            className="rounded-xl bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
