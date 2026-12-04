import React from 'react';
import { Search, Briefcase, Users, CheckSquare, Zap } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatUSD } from '../utils/format';

interface SpotlightModalProps {
  onClose: () => void;
  onNavigate: (tab: string) => void;
}

export const SpotlightModal: React.FC<SpotlightModalProps> = ({ onClose, onNavigate }) => {
  const { deals, contacts, tasks, automations } = useCrm();
  const [query, setQuery] = React.useState('');

  const results = (
    <>
      {deals
        .filter((d) => !query || d.title.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)
        .map((d) => (
          <div
            key={`deal-${d.id}`}
            className="neo-spotlight-item"
            onClick={() => { onClose(); onNavigate('deals'); }}
          >
            <Briefcase className="h-4 w-4" style={{ color: 'var(--neo-accent)' }} />
            <div>
              <span className="neo-spotlight-item-title">{d.title}</span>
              <span className="neo-spotlight-item-meta">Deal • {formatUSD(d.value)}</span>
            </div>
          </div>
        ))}
      {contacts
        .filter((c) => !query || c.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)
        .map((c) => (
          <div
            key={`contact-${c.id}`}
            className="neo-spotlight-item"
            onClick={() => { onClose(); onNavigate('contacts'); }}
          >
            <Users className="h-4 w-4" style={{ color: 'var(--neo-accent)' }} />
            <div>
              <span className="neo-spotlight-item-title">{c.name}</span>
              <span className="neo-spotlight-item-meta">Contact • {c.company}</span>
            </div>
          </div>
        ))}
      {tasks
        .filter((t) => !query || t.title.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)
        .map((t) => (
          <div
            key={`task-${t.id}`}
            className="neo-spotlight-item"
            onClick={() => { onClose(); onNavigate('tasks'); }}
          >
            <CheckSquare className="h-4 w-4" style={{ color: 'var(--neo-accent)' }} />
            <div>
              <span className="neo-spotlight-item-title">{t.title}</span>
              <span className="neo-spotlight-item-meta">Task • {t.priority}</span>
            </div>
          </div>
        ))}
      {automations
        .filter((a) => !query || a.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 5)
        .map((a) => (
          <div
            key={`auto-${a.id}`}
            className="neo-spotlight-item"
            onClick={() => { onClose(); onNavigate('automations'); }}
          >
            <Zap className="h-4 w-4" style={{ color: 'var(--neo-accent)' }} />
            <div>
              <span className="neo-spotlight-item-title">{a.name}</span>
              <span className="neo-spotlight-item-meta">Automation • {a.trigger}</span>
            </div>
          </div>
        ))}
    </>
  );

  return (
    <div className="neo-spotlight" onClick={onClose}>
      <div className="neo-spotlight-panel" onClick={(e) => e.stopPropagation()}>
        <div className="neo-spotlight-header">
          <Search className="h-4 w-4 text-[var(--neo-text-muted)]" />
          <input
            className="neo-spotlight-input"
            autoFocus
            placeholder="Search deals, contacts, tasks, automations…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <div className="neo-spotlight-results">
          {results || (
            <div className="p-4 text-center text-xs text-[var(--neo-text-muted)]">
              No results found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
