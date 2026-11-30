import React from 'react';
import {
  ArrowUpRight,
  CheckSquare,
  DollarSign,
  Plus,
  Sparkles,
  TrendingUp,
  UserPlus,
  Zap,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { DEAL_STAGES, formatRelativeTime, formatShortDate, formatUSD } from '../utils/format';
import { NavTab } from '../types/crm';

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
  onOpenNewDeal: () => void;
  onOpenNewContact: () => void;
  onOpenNewTask: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onOpenNewDeal,
  onOpenNewContact,
  onOpenNewTask,
}) => {
  const {
    deals,
    contacts,
    tasks,
    activities,
    automations,
    openPipelineValue,
    closedWonValue,
    weightedForecastValue,
    winRate,
    openTasksCount,
    runStaleSweep,
    toggleTask,
  } = useCrm();

  const openDeals = deals
    .filter((d) => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost')
    .sort((a, b) => b.value - a.value);

  const stageBreakdown = DEAL_STAGES.filter((s) => s !== 'Closed Lost').map((stage) => {
    const stageDeals = deals.filter((d) => d.stage === stage);
    const total = stageDeals.reduce((sum, d) => sum + d.value, 0);
    return { stage, count: stageDeals.length, total };
  });

  const maxStageTotal = Math.max(...stageBreakdown.map((s) => s.total), 1);
  const upcomingTasks = tasks.filter((t) => !t.completed).slice(0, 4);
  const totalAutomationRuns = automations.reduce((sum, r) => sum + r.runsCount, 0);
  const avgDealValue =
    openDeals.length > 0 ? Math.round(openPipelineValue / openDeals.length) : 0;
  const vipCount = contacts.filter((c) => c.status === 'VIP').length;

  return (
    <div className="space-y-5">
      {/* Hero Greeting + Quick Actions */}
      <div className="liquid-glass rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-sky-300 ring-1 ring-sky-400/25">
              <Sparkles className="h-3 w-3" />
              USD ($) PIPELINE • LIVE AUTOMATION
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
              Good afternoon, NEO Crm
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {openDeals.length} active deals worth{' '}
              <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                {formatUSD(openPipelineValue)}
              </span>{' '}
              across {contacts.length} contacts • {totalAutomationRuns} automated actions executed.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={onOpenNewDeal}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:brightness-110 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              New Deal ($)
            </button>
            <button
              onClick={onOpenNewContact}
              className="liquid-glass liquid-glass-interactive inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold"
            >
              <UserPlus className="h-4 w-4 text-sky-400" />
              Add Contact
            </button>
            <button
              onClick={runStaleSweep}
              className="liquid-glass liquid-glass-interactive inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold"
            >
              <Zap className="h-4 w-4 text-violet-400" />
              Run Sweep
            </button>
          </div>
        </div>
      </div>

      {/* KPI Glass Row */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="liquid-glass liquid-glass-interactive rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Open Pipeline</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight">
            {formatUSD(openPipelineValue)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {openDeals.length} active opportunities
          </p>
        </div>

        <div className="liquid-glass liquid-glass-interactive rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Closed Won</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight text-emerald-400">
            {formatUSD(closedWonValue)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{winRate}% closed win rate</p>
        </div>

        <div className="liquid-glass liquid-glass-interactive rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Weighted Forecast
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-400">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight">
            {formatUSD(Math.round(weightedForecastValue))}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Stage-probability adjusted</p>
        </div>

        <div className="liquid-glass liquid-glass-interactive rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Open Tasks</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
              <CheckSquare className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight">{openTasksCount}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {tasks.filter((t) => !t.completed && t.autoGenerated).length} auto-scheduled
          </p>
        </div>
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pipeline Breakdown */}
        <div className="liquid-glass rounded-3xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight">Pipeline Breakdown ($)</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Avg Deal: <span className="tabular-nums font-semibold text-sky-300">{formatUSD(avgDealValue)}</span> •{' '}
                {vipCount} VIP contacts
              </p>
            </div>
            <button
              onClick={() => onNavigate('deals')}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15"
            >
              Open Board <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {stageBreakdown.map((item) => {
              const pct = Math.max(4, Math.round((item.total / maxStageTotal) * 100));
              const isWon = item.stage === 'Closed Won';
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">
                      {item.stage}{' '}
                      <span className="text-[var(--text-muted)]">({item.count})</span>
                    </span>
                    <span className="tabular-nums font-semibold">{formatUSD(item.total)}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isWon
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                          : 'bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400'
                      }`}
                      style={{ width: item.total === 0 ? '0%' : `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Top Open Deals */}
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Top Active Deals
              </h3>
            </div>
            <div className="space-y-2">
              {openDeals.slice(0, 3).map((deal) => {
                const contact = contacts.find((c) => c.id === deal.contactId);
                return (
                  <div
                    key={deal.id}
                    onClick={() => onNavigate('deals')}
                    className="flex cursor-pointer items-center justify-between rounded-2xl bg-white/5 px-3.5 py-2.5 transition hover:bg-white/10"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{deal.title}</p>
                      <p className="truncate text-xs text-[var(--text-muted)]">
                        {contact?.company || 'No company'} • {deal.stage}
                      </p>
                    </div>
                    <span className="tabular-nums ml-3 shrink-0 rounded-xl bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-300">
                      {formatUSD(deal.value)}
                    </span>
                  </div>
                );
              })}
              {openDeals.length === 0 && (
                <p className="text-xs text-[var(--text-muted)]">No open deals yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Tasks & Automation Pulse */}
        <div className="space-y-4 lg:col-span-5">
          <div className="liquid-glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold tracking-tight">Next Follow-Ups</h2>
                <p className="text-xs text-[var(--text-muted)]">Manual + automated tasks</p>
              </div>
              <button
                onClick={onOpenNewTask}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-2xl bg-white/5 p-3 transition hover:bg-white/10"
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    aria-label="Complete task"
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/30 hover:border-sky-400"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium leading-snug">{task.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span>Due {formatShortDate(task.dueDate)}</span>
                      {task.autoGenerated && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                          <Zap className="h-2.5 w-2.5" /> Auto
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {upcomingTasks.length === 0 && (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  All caught up! No pending tasks.
                </p>
              )}
            </div>
          </div>

          <div className="liquid-glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold tracking-tight">Activity & Automation Pulse</h2>
                <p className="text-xs text-[var(--text-muted)]">Live CRM stream</p>
              </div>
              <button
                onClick={() => onNavigate('automations')}
                className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-3 py-1.5 text-xs font-medium text-violet-300 hover:bg-violet-500/30"
              >
                Studio <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      act.type === 'automation'
                        ? 'bg-violet-400 shadow-[0_0_8px_#a78bfa]'
                        : act.type === 'deal'
                        ? 'bg-sky-400'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug text-[var(--text-primary)]">{act.message}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {formatRelativeTime(act.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
