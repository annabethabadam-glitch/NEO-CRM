import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import {
  AutomationTrigger,
  Contact,
  ContactStatus,
  Deal,
  DealStage,
  Priority,
} from '../types/crm';
import { addDaysISO, DEAL_STAGES } from '../utils/format';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-md sm:items-center"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong w-full max-w-lg rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

/* ---------------- Contact Modal ---------------- */
export const ContactModal: React.FC<{
  initial?: Contact | null;
  onClose: () => void;
}> = ({ initial, onClose }) => {
  const { addContact, updateContact } = useCrm();
  const [name, setName] = useState(initial?.name || '');
  const [role, setRole] = useState(initial?.role || '');
  const [company, setCompany] = useState(initial?.company || '');
  const [email, setEmail] = useState(initial?.email || '');
  const [phone, setPhone] = useState(initial?.phone || '');
  const [status, setStatus] = useState<ContactStatus>(initial?.status || 'Lead');
  const [tagsText, setTagsText] = useState(initial?.tags.join(', ') || '');
  const [notes, setNotes] = useState(initial?.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (initial) {
      updateContact(initial.id, { name, role, company, email, phone, status, tags, notes });
    } else {
      addContact({ name, role, company, email, phone, status, tags, notes });
    }
    onClose();
  };

  return (
    <ModalShell title={initial ? 'Edit Contact' : 'New Contact'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Full Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jordan Taylor"
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Company</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Nova Labs"
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Role</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Founder"
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ContactStatus)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="Lead">Lead</option>
              <option value="Active">Active</option>
              <option value="VIP">VIP</option>
              <option value="Churned">Churned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jordan@novalabs.io"
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (415) 555-0142"
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">
            Tags (comma separated)
          </label>
          <input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="SaaS, Inbound, Q4"
            className="glass-input w-full rounded-2xl px-3 py-2.5"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Context or next steps..."
            className="glass-input w-full rounded-2xl px-3 py-2"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-sky-500/25 hover:brightness-110"
          >
            {initial ? 'Save Changes' : 'Create Contact'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---------------- Deal Modal ---------------- */
export const DealModal: React.FC<{
  initial?: Deal | null;
  defaultContactId?: string;
  onClose: () => void;
}> = ({ initial, defaultContactId, onClose }) => {
  const { contacts, addDeal, updateDeal } = useCrm();
  const [title, setTitle] = useState(initial?.title || '');
  const [value, setValue] = useState(initial ? String(initial.value) : '5000');
  const [stage, setStage] = useState<DealStage>(initial?.stage || 'New Lead');
  const [contactId, setContactId] = useState(
    initial?.contactId || defaultContactId || contacts[0]?.id || ''
  );
  const [priority, setPriority] = useState<Priority>(initial?.priority || 'Medium');
  const [closeDate, setCloseDate] = useState(initial?.closeDate || addDaysISO(14));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const numericVal = Math.max(0, Number(value) || 0);

    if (initial) {
      updateDeal(initial.id, {
        title,
        value: numericVal,
        stage,
        contactId,
        priority,
        closeDate,
      });
    } else {
      addDeal({
        title,
        value: numericVal,
        stage,
        contactId,
        priority,
        closeDate,
      });
    }
    onClose();
  };

  return (
    <ModalShell title={initial ? 'Edit Deal ($)' : 'New Deal ($)'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">Deal Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Acme Annual Platform License"
            className="glass-input w-full rounded-2xl px-3 py-2.5"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">
              Deal Value ($ USD) *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-bold text-sky-300">
                $
              </span>
              <input
                required
                type="number"
                min={0}
                step={50}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="glass-input tabular-nums w-full rounded-2xl py-2.5 pr-3 pl-7 font-semibold"
              />
            </div>
            <p className="mt-1 text-[10px] text-[var(--text-muted)]">
              Deals ≥ $10,000 auto-trigger VIP escalation!
            </p>
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as DealStage)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              {DEAL_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Contact</label>
            <select
              value={contactId}
              onChange={(e) => setContactId(e.target.value)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="">Unassigned</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.company || 'No company'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">
            Expected Close Date
          </label>
          <input
            type="date"
            value={closeDate}
            onChange={(e) => setCloseDate(e.target.value)}
            className="glass-input w-full rounded-2xl px-3 py-2.5"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-sky-500/25 hover:brightness-110"
          >
            {initial ? 'Save Deal' : 'Create Deal'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---------------- Task Modal ---------------- */
export const TaskModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { contacts, deals, addTask } = useCrm();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(addDaysISO(1));
  const [priority, setPriority] = useState<Priority>('Medium');
  const [contactId, setContactId] = useState('');
  const [dealId, setDealId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title,
      dueDate,
      priority,
      completed: false,
      contactId: contactId || undefined,
      dealId: dealId || undefined,
      autoGenerated: false,
    });
    onClose();
  };

  return (
    <ModalShell title="New Follow-Up Task" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">Task Title *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Send Q4 proposal pricing breakdown"
            className="glass-input w-full rounded-2xl px-3 py-2.5"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">
              Linked Contact
            </label>
            <select
              value={contactId}
              onChange={(e) => setContactId(e.target.value)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="">None</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">
              Linked Deal
            </label>
            <select
              value={dealId}
              onChange={(e) => setDealId(e.target.value)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="">None</option>
              {deals.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-sky-500/25 hover:brightness-110"
          >
            Add Task
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---------------- Automation Rule Modal ---------------- */
export const AutomationModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addAutomationRule } = useCrm();
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState<AutomationTrigger>('deal_stage_proposal');
  const [thresholdAmount, setThresholdAmount] = useState('15000');
  const [actionTaskTitle, setActionTaskTitle] = useState('Executive follow-up check-in');
  const [actionPriority, setActionPriority] = useState<Priority>('High');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAutomationRule({
      name,
      description:
        trigger === 'deal_high_value'
          ? `When a deal reaches $${Number(thresholdAmount) || 10000}+, escalate priority and tag contact VIP.`
          : `Automatically runs "${actionTaskTitle}" (${actionPriority} priority) on trigger.`,
      trigger,
      thresholdAmount: trigger === 'deal_high_value' ? Number(thresholdAmount) || 10000 : undefined,
      actionTaskTitle,
      actionPriority,
    });
    onClose();
  };

  return (
    <ModalShell title="Create Automation Rule" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">Rule Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Executive Deal Concierge"
            className="glass-input w-full rounded-2xl px-3 py-2.5"
          />
        </div>

        <div>
          <label className="mb-1 block font-medium text-[var(--text-secondary)]">Trigger</label>
          <select
            value={trigger}
            onChange={(e) => setTrigger(e.target.value as AutomationTrigger)}
            className="glass-input w-full rounded-2xl px-3 py-2.5"
          >
            <option value="contact_created">When a new Contact is added</option>
            <option value="deal_stage_proposal">When a Deal moves to Proposal Sent</option>
            <option value="deal_high_value">When Deal Value reaches $ Threshold</option>
            <option value="deal_won">When a Deal is Closed Won</option>
          </select>
        </div>

        {trigger === 'deal_high_value' && (
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">
              Minimum Deal Value ($ USD)
            </label>
            <input
              type="number"
              min={500}
              step={500}
              value={thresholdAmount}
              onChange={(e) => setThresholdAmount(e.target.value)}
              className="glass-input tabular-nums w-full rounded-2xl px-3 py-2.5"
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">
              Auto-Task Title
            </label>
            <input
              value={actionTaskTitle}
              onChange={(e) => setActionTaskTitle(e.target.value)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-[var(--text-secondary)]">
              Task Priority
            </label>
            <select
              value={actionPriority}
              onChange={(e) => setActionPriority(e.target.value as Priority)}
              className="glass-input w-full rounded-2xl px-3 py-2.5"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-violet-500/25 hover:brightness-110"
          >
            Save & Activate
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
