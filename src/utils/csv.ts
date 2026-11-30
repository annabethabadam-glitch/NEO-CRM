import type { Contact, Deal } from '../types/crm';

function escapeCsv(val: string | number): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function downloadContactsCsv(contacts: Contact[]): void {
  const headers = ['Name', 'Role', 'Company', 'Email', 'Phone', 'Status', 'Tags', 'Notes'];
  const rows = contacts.map((c) => [
    c.name,
    c.role,
    c.company,
    c.email,
    c.phone,
    c.status,
    c.tags.join('; '),
    c.notes,
  ]);
  const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
  triggerDownload(csv, `neo-crm-contacts-${new Date().toISOString().split('T')[0]}.csv`);
}

export function downloadDealsCsv(deals: Deal[], contacts: Contact[]): void {
  const headers = ['Title', 'Value ($ USD)', 'Stage', 'Priority', 'Contact', 'Company', 'Close Date'];
  const rows = deals.map((d) => {
    const contact = contacts.find((c) => c.id === d.contactId);
    return [
      d.title,
      d.value,
      d.stage,
      d.priority,
      contact?.name || '',
      contact?.company || '',
      d.closeDate,
    ];
  });
  const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
  triggerDownload(csv, `neo-crm-deals-${new Date().toISOString().split('T')[0]}.csv`);
}

function triggerDownload(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseSimpleContactsCsv(
  raw: string
): Array<Omit<Contact, 'id' | 'createdAt'>> {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const firstLower = lines[0].toLowerCase();
  const startIdx = firstLower.includes('name') && firstLower.includes('email') ? 1 : 0;

  return lines.slice(startIdx).map((line) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const [name = '', company = '', email = '', phone = '', role = ''] = cols;
    return {
      name: name || 'Imported Lead',
      company,
      email,
      phone,
      role,
      status: 'Lead' as const,
      tags: ['CSV-Import'],
      notes: 'Imported via CSV quick import',
    };
  }).filter((c) => Boolean(c.name));
}
