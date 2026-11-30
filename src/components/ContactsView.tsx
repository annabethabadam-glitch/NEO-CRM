import React, { useState } from 'react';
import { Plus, Search, Download, Upload } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { downloadContactsCsv, parseSimpleContactsCsv } from '../utils/csv';
import { formatUSD } from '../utils/format';

export const ContactsView: React.FC<{
  onNewContact: () => void;
  onEditContact: (contact: { id: string; name: string; role: string; company: string; email: string; phone: string; status: string; tags: string[]; notes: string }) => void;
  onCreateDealForContact: (contactId: string) => void;
}> = ({ onNewContact, onEditContact, onCreateDealForContact }) => {
  const { contacts, deals, addContact, deleteContact } = useCrm();
  const [search, setSearch] = useState('');
  const [importCsv, setImportCsv] = useState(false);
  const [csvText, setCsvText] = useState('');

  const filtered = contacts.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleImport = () => {
    if (!csvText.trim()) return;
    const parsed = parseSimpleContactsCsv(csvText);
    parsed.forEach((c) => addContact(c as never));
    setCsvText('');
    setImportCsv(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <input
            type="text"
            className="neo-input"
            placeholder="Search contacts by name, company, or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            onClick={onNewContact}
            className="neo-btn neo-btn-primary"
          >
            <Plus className="h-4 w-4" />
            New Contact
          </button>
          <button
            onClick={() => setImportCsv(true)}
            className="neo-btn neo-btn-secondary"
          >
            <Upload className="h-4 w-4" />
            Import CSV
          </button>
          <button onClick={() => { downloadContactsCsv(filtered); }}>
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
        <div className="text-xs text-[var(--neo-text-muted)]">
          {filtered.length} of {contacts.length} contacts
        </div>
      </div>

      {importCsv && (
        <div className="neo-card">
          <div className="neo-card-body">
            <h3 className="text-sm font-semibold mb-3">Import Contacts (CSV)</h3>
            <p className="text-xs text-[var(--neo-text-muted)] mb-4">
              Columns: name, role, company, email, phone, status (Lead/Active/VIP/Churned), tags
            </p>
            <textarea
              className="neo-input"
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder='name,role,company,email,phone,status,tags
Sarah Chen,Head of Growth,Stripe,sarah@stripe.com,+1 415 555 0100,VIP,enterprise,whale'
            />
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleImport}
                className="neo-btn neo-btn-primary"
              >
                Import Contacts
              </button>
              <button
                onClick={() => setImportCsv(false)}
                className="neo-btn neo-btn-ghost"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact List */}
      <div className="neo-card">
        <div className="neo-card-header">
          <h2 className="neo-card-title">Contacts</h2>
        </div>
        <div className="neo-card-body p-0">
          <table className="neo-table">
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Name</th>
                <th style={{ width: '18%' }}>Role / Company</th>
                <th style={{ width: '18%' }}>Email</th>
                <th style={{ width: '12%' }}>Status</th>
                <th style={{ width: '14%' }}>Deal Value (USD $)</th>
                <th style={{ width: '16%' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((contact) => {
                const contactDeals = deals.filter((d) => d.contactId === contact.id);
                const total = contactDeals.reduce((sum, d) => sum + d.value, 0);
                return (
                  <tr key={contact.id}>
                    <td>
                      <span className="neo-cell-title">{contact.name}</span>
                    </td>
                    <td>
                      <span className="neo-cell-title">{contact.role}</span>
                      <span className="neo-cell-meta">{contact.company}</span>
                    </td>
                    <td className="neo-cell-meta">{contact.email}</td>
                    <td>
                      <span className={`neo-pill ${statusPill(contact.status)}`}>{contact.status}</span>
                    </td>
                    <td className="neo-cell-usd">{formatUSD(total)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditContact(contact as never)}
                          className="neo-btn neo-btn-ghost neo-btn-sm"
                          title="Edit"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => onCreateDealForContact(contact.id)}
                          className="neo-btn neo-btn-ghost neo-btn-sm"
                          title="Add Deal"
                        >
                          + Deal
                        </button>
                        <button
                          onClick={() => deleteContact(contact.id)}
                          className="neo-btn neo-btn-ghost neo-btn-sm neo-btn-danger"
                          title="Delete"
                        >
                          Del
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-xs text-[var(--neo-text-muted)]">
                    No contacts found.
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

function statusPill(status: string): string {
  const map: Record<string, string> = {
    Lead: 'neo-pill-lead',
    Active: 'neo-pill-active',
    VIP: 'neo-pill-vip',
    Churned: 'neo-pill-churned',
  };
  return map[status] || 'neo-pill-lead';
}
