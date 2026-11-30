import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Check,
  Copy,
  Crown,
  Mail,
  Pencil,
  Phone,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { Contact, DealStage } from '../types/crm';
import { DEAL_STAGES, formatShortDate, formatUSD, getInitials } from '../utils/format';

interface ContactDrawerProps {
  contact: Contact;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onCreateDeal: (contactId: string) => void;
}

export const ContactDrawer: React.FC<ContactDrawerProps> = ({
  contact,
  onClose,
  onEdit,
  onCreateDeal,
}) => {
  const { deals, tasks, moveDealStage, toggleTask, logActivity, updateContact } = useCrm();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState(contact.notes || '');

  useEffect(() => {
    setNoteDraft(contact.notes || '');
  }, [contact.id, contact.notes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const contactDeals = deals.filter((d) => d.contactId === contact.id);
  const contactTasks = tasks.filter((t) => t.contactId === contact.id);
  const activeValue = contactDeals
    .filter((d) => d.stage !== 'Closed Lost')
    .reduce((sum, d) => sum + d.value, 0);
  const primaryDeal = contactDeals[0];

  const templates = [
    {
      id: 'intro',
      label: 'Quick Intro',
      body: `Hi ${contact.name.split(' ')[0]}, great connecting with you${contact.company ? ` and the ${contact.company} team` : ''}! Let me know a good time this week for a quick 15-minute walkthrough.`,
    },
    {
      id: 'proposal',
      label: 'Proposal Follow-Up ($)',
      body: `Hi ${contact.name.split(' ')[0]}, checking in on the ${primaryDeal ? `${primaryDeal.title} (${formatUSD(primaryDeal.value)})` : 'proposal'} we shared. Happy to answer any questions or adjust scope so we can hit your timeline!`,
    },
    {
      id: 'vip',
      label: 'VIP Check-In',
      body: `Hey ${contact.name.split(' ')[0]}, wanted to personally check in on your Q4 priorities${contact.company ? ` at ${contact.company}` : ''} and see how we can help move things faster.`,
    },
  ];

  const handleCopyTemplate = async (id: string, label: string, body: string) => {
    try {
      await navigator.clipboard.writeText(body);
    } catch {
      // clipboard fallback ignored in restricted environments
    }
    setCopiedId(id);
    logActivity('note', `Copied "${label}" template for ${contact.name}`);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSaveNotes = () => {
    updateContact(contact.id, { notes: noteDraft });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong flex h-full w-full max-w-md flex-col overflow-y-auto p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/40 via-indigo-500/40 to-violet-500/40 text-base font-bold ring-1 ring-white/25">
              {getInitials(contact.name)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight">{contact.name}</h2>
                {contact.status === 'VIP' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                    <Crown className="h-3 w-3" /> VIP
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {contact.role || 'Contact'} • {contact.company || 'Independent'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onEdit(contact)}
              title="Edit contact"
              className="rounded-full bg-white/10 p-2 hover:bg-white/20"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onClose}
              aria-label="Close contact drawer"
              className="rounded-full bg-white/10 p-2 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contact Info & Value */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl bg-white/5 p-3">
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Total Value ($)
            </span>
            <p className="tabular-nums mt-0.5 text-lg font-bold text-sky-300">
              {formatUSD(activeValue)}
            </p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3">
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Status
            </span>
            <p className="mt-0.5 text-sm font-semibold">{contact.status}</p>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 rounded-2xl bg-white/5 p-3.5 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{contact.company || '—'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{contact.email || '—'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>{contact.phone || '—'}</span>
          </div>
        </div>

        {/* Quick Follow-Up Templates */}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-1.5">
            <Send className="h-3.5 w-3.5 text-sky-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              1-Tap Follow-Up Templates
            </h3>
          </div>
          <div className="space-y-2">
            {templates.map((tpl) => (
              <div key={tpl.id} className="rounded-2xl bg-white/5 p-3 text-xs">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-semibold text-sky-300">{tpl.label}</span>
                  <div className="flex items-center gap-1">
                    {contact.email && (
                      <a
                        href={`mailto:${encodeURIComponent(contact.email)}?subject=${encodeURIComponent(
                          primaryDeal ? `${primaryDeal.title} — Follow-Up` : 'Quick Follow-Up'
                        )}&body=${encodeURIComponent(tpl.body)}`}
                        onClick={() =>
                          logActivity('note', `Opened email draft "${tpl.label}" for ${contact.name}`)
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2 py-1 text-[10px] font-semibold text-sky-300 hover:bg-sky-500/30"
                      >
                        <Mail className="h-2.5 w-2.5" /> Email
                      </a>
                    )}
                    {contact.phone && (
                      <a
                        href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                          tpl.body
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() =>
                          logActivity('note', `Launched WhatsApp "${tpl.label}" for ${contact.name}`)
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-1 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                      >
                        WA
                      </a>
                    )}
                    <button
                      onClick={() => handleCopyTemplate(tpl.id, tpl.label, tpl.body)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold hover:bg-white/20"
                    >
                      {copiedId === tpl.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="leading-relaxed text-[var(--text-secondary)]">{tpl.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Linked Deals */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <Briefcase className="h-3.5 w-3.5 text-sky-400" />
              Deals ({contactDeals.length})
            </h3>
            <button
              onClick={() => onCreateDeal(contact.id)}
              className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/30"
            >
              <Plus className="h-3 w-3" /> Deal ($)
            </button>
          </div>
          <div className="space-y-2">
            {contactDeals.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-white/5 p-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{d.title}</p>
                  <p className="tabular-nums text-[11px] font-bold text-sky-300">
                    {formatUSD(d.value)}
                  </p>
                </div>
                <select
                  value={d.stage}
                  onChange={(e) => moveDealStage(d.id, e.target.value as DealStage)}
                  className="glass-input rounded-xl px-2 py-1 text-[11px]"
                >
                  {DEAL_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            {contactDeals.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">No deals linked yet.</p>
            )}
          </div>
        </div>

        {/* Linked Tasks */}
        <div className="mt-5">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Tasks ({contactTasks.length})
          </h3>
          <div className="space-y-2">
            {contactTasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-2.5 rounded-2xl bg-white/5 p-2.5 text-xs"
              >
                <button
                  onClick={() => toggleTask(t.id)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    t.completed ? 'border-emerald-400 bg-emerald-500 text-white' : 'border-white/30'
                  }`}
                >
                  {t.completed && <Check className="h-3 w-3" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={t.completed ? 'line-through text-[var(--text-muted)]' : ''}>
                    {t.title}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    Due {formatShortDate(t.dueDate)}
                  </p>
                </div>
              </div>
            ))}
            {contactTasks.length === 0 && (
              <p className="text-xs text-[var(--text-muted)]">No tasks linked yet.</p>
            )}
          </div>
        </div>

        {/* Persistent Notes */}
        <div className="mt-5 pb-4">
          <div className="mb-1.5 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Notes
            </h3>
            <button
              onClick={handleSaveNotes}
              className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold hover:bg-white/20"
            >
              Save Note
            </button>
          </div>
          <textarea
            rows={3}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Write context, objections, or next steps..."
            className="glass-input w-full rounded-2xl p-3 text-xs"
          />
        </div>
      </div>
    </div>
  );
};
