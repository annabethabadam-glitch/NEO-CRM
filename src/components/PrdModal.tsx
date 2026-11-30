import React, { useEffect } from 'react';
import { FileText, Sparkles, X, Zap } from 'lucide-react';

export const PrdModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight">NEO Crm — Product Spec (PRD.md)</h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                USD ($) • Fast Build • iOS Liquid Glass • Built-in Automations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close PRD"
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="rounded-2xl bg-white/5 p-3.5">
            <h3 className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" /> Core Principles
            </h3>
            <ul className="list-disc space-y-1 pl-4">
              <li>
                <strong>Simple & Fast:</strong> Zero heavy backend setup; Vite + React + TypeScript builds in ~2.5s with instant local persistence.
              </li>
              <li>
                <strong>USD ($) Native:</strong> Open Pipeline, Weighted Forecast, Closed Won, and CSV exports all formatted in <code>$</code>.
              </li>
              <li>
                <strong>iPhone Glassmorphism:</strong> Translucent frosted glass layers, specular top-rim borders, Dynamic Island live status pill, and floating dock.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-white/5 p-3.5">
            <h3 className="mb-2 flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Zap className="h-3.5 w-3.5 text-violet-400" /> Active Automation Rules
            </h3>
            <div className="space-y-2">
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="font-semibold text-white">1. Instant Lead Welcome</p>
                <p>New Contact added or CSV imported → auto-creates a 24h intro task.</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="font-semibold text-white">2. Proposal Follow-Up Timer</p>
                <p>Deal moved to <strong>Proposal Sent</strong> → schedules a High-priority <code>$</code> follow-up in 2 days.</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="font-semibold text-white">3. Whale Deal VIP Escalation</p>
                <p>Deal value <strong>≥ $10,000</strong> → sets High priority, upgrades Contact to <strong>VIP</strong>, fires Dynamic Island alert.</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="font-semibold text-white">4. Closed Won Onboarding & Stale Sweep</p>
                <p>Deal won → marks Contact Active + kickoff task. One-click Sweep catches open deals missing follow-ups.</p>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            Full markdown specification is saved in the repository root as <code>PRD.md</code>.
          </p>
        </div>
      </div>
    </div>
  );
};
