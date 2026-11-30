import React, { useRef, useState } from 'react';
import {
  Building2,
  Crown,
  Download,
  Mail,
  MessageSquarePlus,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { Contact, ContactStatus } from '../types/crm';
import { formatUSD, getInitials } from '../utils/format';
import { downloadContactsCsv, parseSimpleContactsCsv } from '../utils/csv';
import { ContactDrawer } from './ContactDrawer';

interface ContactsViewProps {
  onNewContact: () => void;
  onEditContact: (contact: Contact) => void;
  onCreateDealForContact: (contactId: string) => void;
}

const STATUS_FILTERS: Array<'All' | ContactStatus> = ['All', 'VIP', 'Active', 'Lead', 'Churned'];

export const ContactsView: React.FC<ContactsViewProps> = ({
  onNewContact,
  onEditContact,
  onCreateDealForContact,
}) => {
  const { contacts, deals, addContact, deleteContact, logActivity } = useCrm();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ContactStatus>('All');
  const [noteContactId, setNoteContactId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedContact = contacts.find((c) => c.id === selectedContactId) || null;

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseSimpleContactsCsv(String(reader.result || ''));
      parsed.forEach((c) => addContact(c));
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const filtered = contacts.filter((c) => {
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const haystack = `${c.name} ${c.company} ${c.email} ${c.tags.join(' ')}`.toLowerCase();
    return matchesStatus && haystack.includes(query.toLowerCase());
  });

  const handleSaveNote = (contact: Contact) => {
    if (!noteText.trim()) return;
    logActivity('note', `Note on ${contact.name}: "${noteText.trim()}"`);
    setNoteText('');
    setNoteContactId(null);
  };

  return (
    <div className="space-y-4">
      <div className="liquid-glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Contacts</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {contacts.length} people • Linked USD ($) deal value & VIP tags
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search contacts or tags..."
                className="glass-input w-full rounded-2xl py-2 pr-3 pl-8 text-xs"
              />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              title="Import Contacts CSV (Name, Company, Email, Phone, Role)"
              className="liquid-glass liquid-glass-interactive inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold"
            >
              <Upload className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <button
              onClick={() => downloadContactsCsv(contacts)}
              title="Export Contacts CSV"
              className="liquid-glass liquid-glass-interactive inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>

            <button
              onClick={onNewContact}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/20 hover:brightness-110 active:scale-95"
            >
              <Plus className="h-4 w-4" /> Add Contact
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                statusFilter === status
                  ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/40'
                  : 'bg-white/10 text-[var(--text-secondary)] hover:bg-white/15'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((contact) => {
          const contactDeals = deals.filter(
            (d) => d.contactId === contact.id && d.stage !== 'Closed Lost'
          );
          const totalValue = contactDeals.reduce((sum, d) => sum + d.value, 0);

          return (
            <div
              key={contact.id}
              className="liquid-glass liquid-glass-interactive flex flex-col justify-between rounded-3xl p-5"
            >
              <div>
                <div
                  onClick={() => setSelectedContactId(contact.id)}
                  className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl p-1 -m-1 transition hover:bg-white/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/35 via-indigo-500/35 to-violet-500/35 text-sm font-bold ring-1 ring-white/25">
                      {getInitials(contact.name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold hover:text-sky-300">
                        {contact.name}
                      </h3>
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {contact.role || 'Contact'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      contact.status === 'VIP'
                        ? 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/35'
                        : contact.status === 'Active'
                        ? 'bg-emerald-400/20 text-emerald-300'
                        : contact.status === 'Lead'
                        ? 'bg-sky-400/20 text-sky-300'
                        : 'bg-rose-400/20 text-rose-300'
                    }`}
                  >
                    {contact.status === 'VIP' && <Crown className="h-3 w-3" />}
                    {contact.status}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span className="truncate">{contact.company || 'Independent'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span className="truncate">{contact.email || 'No email'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span>{contact.phone || 'No phone'}</span>
                  </div>
                </div>

                {contact.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {contact.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {contact.notes && (
                  <p className="mt-3 line-clamp-2 text-xs text-[var(--text-muted)]">
                    {contact.notes}
                  </p>
                )}

                {noteContactId === contact.id && (
                  <div className="mt-3 flex gap-1.5">
                    <input
                      type="text"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Quick call or meeting note..."
                      className="glass-input flex-1 rounded-xl px-2.5 py-1.5 text-xs"
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveNote(contact)}
                    />
                    <button
                      onClick={() => handleSaveNote(contact)}
                      className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Deal Value
                  </span>
                  <span className="tabular-nums text-sm font-bold text-sky-300">
                    {formatUSD(totalValue)}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onCreateDealForContact(contact.id)}
                    className="rounded-xl bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/30"
                  >
                    + Deal
                  </button>
                  <button
                    onClick={() =>
                      setNoteContactId(noteContactId === contact.id ? null : contact.id)
                    }
                    title="Log quick note"
                    className="rounded-xl bg-white/10 p-1.5 hover:bg-white/20"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onEditContact(contact)}
                    title="Edit contact"
                    className="rounded-xl bg-white/10 p-1.5 hover:bg-white/20"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => deleteContact(contact.id)}
                    title="Delete contact"
                    className="rounded-xl bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-[var(--text-muted)]">
          No contacts match your filter.
        </div>
      )}

      {selectedContact && (
        <ContactDrawer
          contact={selectedContact}
          onClose={() => setSelectedContactId(null)}
          onEdit={(c) => {
            setSelectedContactId(null);
            onEditContact(c);
          }}
          onCreateDeal={(cid) => {
            setSelectedContactId(null);
            onCreateDealForContact(cid);
          }}
        />
      )}
    </div>
  );
};
