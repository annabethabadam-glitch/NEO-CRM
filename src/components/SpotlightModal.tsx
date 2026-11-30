import React, { useEffect, useState } from 'react';
import { Briefcase, CheckSquare, Search, Users, X, Zap } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { NavTab } from '../types/crm';
import { formatUSD } from '../utils/format';

interface SpotlightModalProps {
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
}

export const SpotlightModal: React.FC<SpotlightModalProps> = ({ onClose, onNavigate }) => {
  const { contacts, deals, tasks, automations } = useCrm();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const q = query.trim().toLowerCase();

  const matchedDeals = deals
    .filter((d) => !q || d.title.toLowerCase().includes(q) || d.stage.toLowerCase().includes(q))
    .slice(0, 4);

  const matchedContacts = contacts
    .filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const matchedTasks = tasks
    .filter((t) => !q || t.title.toLowerCase().includes(q))
    .slice(0, 3);

  const matchedAutos = automations
    .filter((a) => !q || a.name.toLowerCase().includes(q))
    .slice(0, 3);

  const go = (tab: NavTab) => {
    onNavigate(tab);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-3 pt-20 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong w-full max-w-xl overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-sky-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Spotlight Search — deals ($), contacts, tasks, automations..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="rounded-full bg-white/10 p-1 hover:bg-white/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-4 text-xs">
          {matchedDeals.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Deals ($)
              </p>
              <div className="space-y-1.5">
                {matchedDeals.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => go('deals')}
                    className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-left hover:bg-white/10"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Briefcase className="h-3.5 w-3.5 text-sky-400" />
                      {d.title}
                      <span className="text-[11px] text-[var(--text-muted)]">• {d.stage}</span>
                    </span>
                    <span className="tabular-nums font-bold text-sky-300">
                      {formatUSD(d.value)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedContacts.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Contacts
              </p>
              <div className="space-y-1.5">
                {matchedContacts.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => go('contacts')}
                    className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-left hover:bg-white/10"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Users className="h-3.5 w-3.5 text-emerald-400" />
                      {c.name}
                      <span className="text-[11px] text-[var(--text-muted)]">• {c.company}</span>
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">
                      {c.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedTasks.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Tasks
              </p>
              <div className="space-y-1.5">
                {matchedTasks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => go('tasks')}
                    className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-left hover:bg-white/10"
                  >
                    <span className="flex items-center gap-2 truncate font-medium">
                      <CheckSquare className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span className="truncate">{t.title}</span>
                    </span>
                    <span className="ml-2 shrink-0 text-[10px] text-[var(--text-muted)]">
                      {t.completed ? 'Done' : t.priority}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedAutos.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Automations
              </p>
              <div className="space-y-1.5">
                {matchedAutos.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => go('automations')}
                    className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-left hover:bg-white/10"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Zap className="h-3.5 w-3.5 text-violet-400" />
                      {a.name}
                    </span>
                    <span className="text-[10px] text-violet-300">
                      {a.enabled ? 'Active' : 'Paused'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedDeals.length === 0 &&
            matchedContacts.length === 0 &&
            matchedTasks.length === 0 &&
            matchedAutos.length === 0 && (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                No matching records for "{query}".
              </p>
            )}
        </div>
      </div>
    </div>
  );
};
