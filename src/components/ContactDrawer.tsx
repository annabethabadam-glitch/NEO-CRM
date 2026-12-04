import React from 'react';
import { Mail, Phone, Clock, Tag, Calendar, DollarSign, ChevronRight, ArrowLeft, X, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatUSD, formatShortDate } from '../utils/format';

interface ContactDrawerProps {
  contact: { id: string; name: string; role: string; company: string; email: string; phone: string; status: string; tags: string[]; notes: string; createdAt: string };
  onClose: () => void;
}

export const ContactDrawer: React.FC<ContactDrawerProps> = ({ contact, onClose }) => {
  const { deals, tasks, addTask, updateContact, deleteContact } = useCrm();
  const [isOpen, setIsOpen] = React.useState(true);

  const contactDeals = deals.filter((d) => d.contactId === contact.id);
  const totalDealValue = contactDeals.reduce((sum, d) => sum + d.value, 0);
  const contactTasks = tasks.filter((t) => t.contactId === contact.id);
  const openTasks = contactTasks.filter((t) => !t.completed);

  const statusColors: Record<string, string> = {
    Lead: 'bg-gray-600/10 text-gray-400 border-gray-600/20',
    Active: 'bg-emerald-600/10 text-emerald-400 border-emerald-600/20',
    VIP: 'bg-purple-600/10 text-purple-400 border-purple-600/20',
    Churned: 'bg-red-600/10 text-red-400 border-red-600/20',
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex ${isOpen ? '' : 'hidden'}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Drawer Panel */}
      <div
        className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[var(--neo-surface)] border-l border-[var(--neo-border)] shadow-[var(--neo-shadow)] transform transition-transform duration-300"
        style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--neo-border)] bg-[var(--neo-surface-hover)]">
          <button onClick={onClose} className="neo-btn-icon">
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white font-bold">
              {contact.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <div>
              <div className="text-sm font-bold">{contact.name}</div>
              <div className="text-xs text-[var(--neo-text-secondary)]">{contact.role} • {contact.company}</div>
            </div>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="overflow-y-auto p-5">
          {/* Contact Info */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--neo-text-muted)] mb-3">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[var(--neo-text-muted)]" />
                <span className="text-sm">{contact.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[var(--neo-text-muted)]" />
                <span className="text-sm">{contact.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Tag className="h-4 w-4 text-[var(--neo-text-muted)]" />
                <span className={`neo-pill ${statusColors[contact.status] || ''}`}>{contact.status}</span>
              </div>
              {contact.tags.length > 0 && (
                <div className="flex items-center gap-3">
                  <Tag className="h-4 w-4 text-[var(--neo-text-muted)]" />
                  <span className="text-sm text-[var(--neo-text-secondary)]">{contact.tags.join(', ')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Deal Value */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--neo-text-muted)]">Pipeline Value</h3>
              <span className="tabular-nums font-bold text-[var(--neo-success)]">{formatUSD(totalDealValue)}</span>
            </div>
            {contactDeals.length > 0 ? (
              <div className="space-y-2">
                {contactDeals.map((d) => (
                  <div key={d.id} className="flex items-center justify-between text-sm">
                    <span className="neo-cell-title">{d.title}</span>
                    <span className="tabular-nums font-semibold">{formatUSD(d.value)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--neo-text-muted)]">No linked deals.</p>
            )}
          </div>

          {/* Open Tasks */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--neo-text-muted)]">Open Tasks ({openTasks.length})</h3>
              <button
                onClick={() => {
                  addTask({
                    title: `Follow up with ${contact.name}`,
                    priority: 'Medium',
                    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                    completed: false,
                    contactId: contact.id,
                  });
                  setIsOpen(false);
                }}
                className="neo-btn neo-btn-ghost neo-btn-sm"
              >
                <Plus className="h-3 w-3" /> Add Task
              </button>
            </div>
            {openTasks.length > 0 ? (
              <div className="space-y-2">
                {openTasks.map((t) => (
                  <div key={t.id} className="flex items-start gap-2 text-sm">
                    <span className="mt-0.5 block w-4 h-4 rounded-full border border-[var(--neo-border)]" />
                    <div>
                      <div className="neo-cell-title">{t.title}</div>
                      <div className="text-[10px] text-[var(--neo-text-muted)]">Due {formatShortDate(t.dueDate)}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--neo-text-muted)]">No open tasks.</p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--neo-text-muted)] mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => { window.location.href = `mailto:${contact.email}`; }}
                className="neo-btn neo-btn-secondary flex items-center justify-center gap-2"
              >
                <Mail className="h-3 w-3" /> Email
              </button>
              <button
                onClick={() => { window.open(`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`, '_blank'); }}
                className="neo-btn neo-btn-secondary flex items-center justify-center gap-2"
              >
                <Phone className="h-3 w-3" /> WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-4 border-t border-[var(--neo-border)] bg-[var(--neo-surface-hover)]">
          <button
            onClick={() => { deleteContact(contact.id); onClose(); }}
            className="neo-btn neo-btn-ghost neo-btn-danger w-full"
          >
            Delete Contact
          </button>
        </div>
      </div>
    </div>
  );
};
