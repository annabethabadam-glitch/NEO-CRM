import React from 'react';
import { Mail, Phone, Clock, Tag, Calendar, Download, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatUSD } from '../utils/format';

interface ContactModalProps {
  initial: { id: string; name: string; role: string; company: string; email: string; phone: string; status: string; tags: string[]; notes: string } | null;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ initial, onClose }) => {
  const { addContact, updateContact } = useCrm();
  const [name, setName] = React.useState(initial?.name || '');
  const [role, setRole] = React.useState(initial?.role || '');
  const [company, setCompany] = React.useState(initial?.company || '');
  const [email, setEmail] = React.useState(initial?.email || '');
  const [phone, setPhone] = React.useState(initial?.phone || '');
  const [status, setStatus] = React.useState(initial?.status || 'Lead');
  const [tags, setTags] = React.useState(initial?.tags || []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      role: role.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      status: status as any,
      tags,
      notes: '',
    };
    if (initial) {
      updateContact(initial.id, payload as never);
    } else {
      addContact(payload as never);
    }
    onClose();
  };

  return (
    <div className="neo-modal-overlay" onClick={onClose}>
      <div className="neo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="neo-modal-header">
          <h2 className="neo-modal-title">{initial ? 'Edit Contact' : 'New Contact'}</h2>
          <button className="neo-modal-close" onClick={onClose}>
            <span>×</span>
          </button>
        </div>
        <form onSubmit={handleSave} className="neo-modal-body">
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Name</label>
              <input className="neo-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Role</label>
              <input className="neo-input" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Company</label>
              <input className="neo-input" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Email</label>
              <input type="email" className="neo-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Phone</label>
              <input className="neo-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Status</label>
              <select className="neo-select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>Lead</option>
                <option>Active</option>
                <option>VIP</option>
                <option>Churned</option>
              </select>
            </div>
          </div>
          <div className="neo-form-group">
            <label className="neo-form-label">Tags (comma-separated)</label>
            <input
              className="neo-input"
              value={tags.join(', ')}
              onChange={(e) => setTags(e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
              placeholder="e.g. enterprise, whale"
            />
          </div>
          <div className="neo-modal-actions">
            <button type="button" className="neo-btn neo-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="neo-btn neo-btn-primary">
              {initial ? 'Save Changes' : 'Create Contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DealModalProps {
  initial: { id: string; title: string; value: number; stage: string; contactId: string | null; priority: string; closeDate: string } | null;
  defaultContactId?: string;
  onClose: () => void;
}

export const DealModal: React.FC<DealModalProps> = ({ initial, defaultContactId, onClose }) => {
  const { addDeal, updateDeal } = useCrm();
  const [title, setTitle] = React.useState(initial?.title || '');
  const [value, setValue] = React.useState(initial ? String(initial.value) : '');
  const [stage, setStage] = React.useState(initial?.stage || 'New Lead');
  const [contactId, setContactId] = React.useState(defaultContactId || initial?.contactId || '');
  const [priority, setPriority] = React.useState(initial?.priority || 'Medium');
  const [closeDate, setCloseDate] = React.useState(initial?.closeDate || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      value: parseFloat(value) || 0,
      stage: stage as any,
      contactId: contactId || null,
      priority: priority as any,
      closeDate,
    };
    if (initial) {
      updateDeal(initial.id, payload as never);
    } else {
      addDeal(payload as never);
    }
    onClose();
  };

  return (
    <div className="neo-modal-overlay" onClick={onClose}>
      <div className="neo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="neo-modal-header">
          <h2 className="neo-modal-title">{initial ? 'Edit Deal' : 'New Deal'}</h2>
          <button className="neo-modal-close" onClick={onClose}>
            <span>×</span>
          </button>
        </div>
        <form onSubmit={handleSave} className="neo-modal-body">
          <div className="neo-form-group">
            <label className="neo-form-label">Deal Title</label>
            <input className="neo-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Value (USD $)</label>
              <input type="number" className="neo-input" value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Stage</label>
              <select className="neo-select" value={stage} onChange={(e) => setStage(e.target.value)}>
                <option>New Lead</option>
                <option>Qualified</option>
                <option>Proposal Sent</option>
                <option>Negotiation</option>
                <option>Closed Won</option>
                <option>Closed Lost</option>
              </select>
            </div>
          </div>
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Priority</label>
              <select className="neo-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Close Date</label>
              <input type="date" className="neo-input" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} />
            </div>
          </div>
          <div className="neo-form-group">
            <label className="neo-form-label">Linked Contact ID (optional)</label>
            <input className="neo-input" value={contactId} onChange={(e) => setContactId(e.target.value)} placeholder="Leave blank for no contact" />
          </div>
          <div className="neo-modal-actions">
            <button type="button" className="neo-btn neo-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="neo-btn neo-btn-primary">
              {initial ? 'Save Changes' : 'Create Deal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TaskModalProps {
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({ onClose }) => {
  const { addTask } = useCrm();
  const [title, setTitle] = React.useState('');
  const [priority, setPriority] = React.useState('Medium');
  const [dueDate, setDueDate] = React.useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      priority: priority as any,
      dueDate,
      completed: false,
    });
    onClose();
  };

  return (
    <div className="neo-modal-overlay" onClick={onClose}>
      <div className="neo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="neo-modal-header">
          <h2 className="neo-modal-title">New Task</h2>
          <button className="neo-modal-close" onClick={onClose}>
            <span>×</span>
          </button>
        </div>
        <form onSubmit={handleSave} className="neo-modal-body">
          <div className="neo-form-group">
            <label className="neo-form-label">Task Title</label>
            <input className="neo-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Priority</label>
              <select className="neo-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Due Date</label>
              <input type="date" className="neo-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <div className="neo-modal-actions">
            <button type="button" className="neo-btn neo-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="neo-btn neo-btn-primary">Create Task</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface AutomationModalProps {
  onClose: () => void;
}

export const AutomationModal: React.FC<AutomationModalProps> = ({ onClose }) => {
  const { addAutomationRule } = useCrm();
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [trigger, setTrigger] = React.useState('contact_created');
  const [thresholdAmount, setThresholdAmount] = React.useState('');
  const [actionTaskTitle, setActionTaskTitle] = React.useState('');
  const [actionPriority, setActionPriority] = React.useState('High');

  const triggers: Array<{ value: string; label: string }> = [
    { value: 'contact_created', label: 'Contact Created' },
    { value: 'deal_stage_proposal', label: 'Deal → Proposal Sent' },
    { value: 'deal_high_value', label: 'High-Value Deal (≥ $10,000)' },
    { value: 'deal_won', label: 'Deal → Closed Won' },
    { value: 'stale_sweep', label: 'Stale Deal Sweep' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAutomationRule({
      name: name.trim(),
      description: description.trim(),
      trigger: trigger as any,
      thresholdAmount: trigger === 'deal_high_value' ? (parseFloat(thresholdAmount) || 10000) : undefined,
      actionTaskTitle: actionTaskTitle.trim() || undefined,
      actionPriority: actionPriority as any,
    });
    onClose();
  };

  return (
    <div className="neo-modal-overlay" onClick={onClose}>
      <div className="neo-modal" onClick={(e) => e.stopPropagation()}>
        <div className="neo-modal-header">
          <h2 className="neo-modal-title">New Automation Rule</h2>
          <button className="neo-modal-close" onClick={onClose}>
            <span>×</span>
          </button>
        </div>
        <form onSubmit={handleSave} className="neo-modal-body">
          <div className="neo-form-group">
            <label className="neo-form-label">Rule Name</label>
            <input className="neo-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="neo-form-group">
            <label className="neo-form-label">Description</label>
            <input className="neo-input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="neo-form-group">
            <label className="neo-form-label">Trigger Event</label>
            <select className="neo-select" value={trigger} onChange={(e) => setTrigger(e.target.value)}>
              {triggers.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          {trigger === 'deal_high_value' && (
            <div className="neo-form-group">
              <label className="neo-form-label">Threshold Amount (USD $)</label>
              <input type="number" className="neo-input" value={thresholdAmount} onChange={(e) => setThresholdAmount(e.target.value)} placeholder="10000" />
            </div>
          )}
          <div className="neo-form-row">
            <div className="neo-form-group">
              <label className="neo-form-label">Task Title</label>
              <input className="neo-input" value={actionTaskTitle} onChange={(e) => setActionTaskTitle(e.target.value)} placeholder="e.g. Follow up on proposal" />
            </div>
            <div className="neo-form-group">
              <label className="neo-form-label">Task Priority</label>
              <select className="neo-select" value={actionPriority} onChange={(e) => setActionPriority(e.target.value)}>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>
          <div className="neo-modal-actions">
            <button type="button" className="neo-btn neo-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="neo-btn neo-btn-primary">Create Rule</button>
          </div>
        </form>
      </div>
    </div>
  );
};
