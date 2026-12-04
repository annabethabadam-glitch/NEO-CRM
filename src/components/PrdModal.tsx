import React from 'react';
import { FileText, Download, DollarSign, Zap, LayoutDashboard } from 'lucide-react';
import { useCrm } from '../context/CrmContext';

interface PrdModalProps {
  onClose: () => void;
}

export const PrdModal: React.FC<PrdModalProps> = ({ onClose }) => {
  const { automations } = useCrm();

  return (
    <div className="neo-modal-overlay" onClick={onClose}>
      <div className="neo-modal" style={{ maxWidth: '700px' }} onClick={(e) => e.stopPropagation()}>
        <div className="neo-modal-header">
          <h2 className="neo-modal-title">Product Requirements (PRD.md)</h2>
          <button className="neo-modal-close" onClick={onClose}>
            <span>×</span>
          </button>
        </div>
        <div className="neo-modal-body">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[var(--neo-text-muted)] mb-2">
              <FileText className="h-3 w-3" />
              <span>NEO Crm — Product Requirements Document v1.0</span>
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold mb-1">Vision</h3>
                <p className="text-xs text-[var(--neo-text-secondary)]">
                  Fast, lightweight, automation-first CRM with USD ($) pricing and a clean,
                  Zoho-inspired professional interface. Built for lean sales teams who want
                  enterprise-grade pipeline visibility without bloat.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-1">Currency</h3>
                <p className="text-xs text-[var(--neo-text-secondary)]">
                  All deals, forecasts, and KPIs use <span className="font-semibold tabular-nums">$ USD</span>.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-1">Modules</h3>
                <p className="text-xs text-[var(--neo-text-secondary)]">
                  Dashboard (KPIs • pipeline • forecast • tasks), Deals (Kanban • list • CSV export),
                  Contacts (grid • table • CSV import/export • 360° drawer), Tasks (filters • auto-generated),
                  Automation Studio (rules • test-run • stale sweep), Spotlight Search (⌘K).
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-1">Default Automation Rules</h3>
                <ul className="text-xs text-[var(--neo-text-secondary)] space-y-1 list-disc pl-4">
                  {automations.map((r) => (
                    <li key={r.id}>{r.name} — {r.description}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-1">Design Reference</h3>
                <p className="text-xs text-[var(--neo-text-secondary)]">
                  Professional Zoho CRM-style layout: left sidebar navigation, top header bar,
                  data-dense tables, status badges, clean cards, dark/light themes. No glassmorphism.
                </p>
              </div>
            </div>

            <div className="neo-modal-actions">
              <button type="button" className="neo-btn neo-btn-ghost" onClick={onClose}>
                Close
              </button>
              <button type="button" className="neo-btn neo-btn-secondary" onClick={() => { window.open('https://github.com/annabethabadam-glitch/NEO-CRM/blob/main/PRD.md', '_blank'); }}>
                <Download className="h-3 w-3 mr-1" /> View PRD.md on GitHub
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
