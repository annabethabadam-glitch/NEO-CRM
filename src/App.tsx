import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  Download,
  FileText,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Users,
  Zap,
  X,
} from 'lucide-react';
import { CrmProvider, useCrm } from './context/CrmContext';
import { Contact, Deal, NavTab } from './types/crm';
import { DashboardView } from './components/DashboardView';
import { DealsView } from './components/DealsView';
import { ContactsView } from './components/ContactsView';
import { TasksView } from './components/TasksView';
import { AutomationView } from './components/AutomationView';
import { SpotlightModal } from './components/SpotlightModal';
import { PrdModal } from './components/PrdModal';
import {
  AutomationModal,
  ContactModal,
  DealModal,
  TaskModal,
} from './components/Modals';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'deals', label: 'Deals', icon: Briefcase },
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'automations', label: 'Automations', icon: Zap },
];

const NeoCrmShell: React.FC = () => {
  const {
    theme,
    toggleTheme,
    exportJson,
    resetDemoData,
    openTasksCount,
    automations,
  } = useCrm();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [prdOpen, setPrdOpen] = useState(false);

  // Modal states
  const [contactModal, setContactModal] = useState<{
    open: boolean;
    editing?: Contact | null;
  }>({ open: false });
  const [dealModal, setDealModal] = useState<{
    open: boolean;
    editing?: Deal | null;
    defaultContactId?: string;
  }>({ open: false });
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [autoModalOpen, setAutoModalOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeAutoCount = automations.filter((a) => a.enabled).length;

  return (
    <div className="neo-shell">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-140 bg-black/40 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="neo-body">
        {/* Left Sidebar */}
        <aside className={`neo-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="neo-sidebar-inner">
            <div className="neo-brand" style={{ padding: '14px 16px', borderBottom: '1px solid var(--neo-border)' }}>
              <div className="neo-brand-icon">N</div>
              <div className="neo-brand-text">NEO Crm</div>
            </div>

            <div className="neo-nav-section">
              <div className="neo-nav-section-title">Main</div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`neo-nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon className={isActive ? 'text-neo-accent' : ''} />
                    {item.label}
                    {item.id === 'tasks' && openTasksCount > 0 && (
                      <span className="neo-badge">{openTasksCount}</span>
                    )}
                    {item.id === 'automations' && (
                      <span className="neo-badge">{activeAutoCount}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="neo-nav-section">
              <div className="neo-nav-section-title">Tools</div>
              <button
                onClick={() => setSpotlightOpen(true)}
                className="neo-nav-item"
              >
                <Search className="h-4 w-4" style={{ color: 'var(--neo-text-secondary)' }} />
                Search
                <kbd className="ml-auto neo-badge" style={{ background: 'var(--neo-border)', color: 'var(--neo-text-muted)' }}>⌘K</kbd>
              </button>
              <button
                onClick={() => setPrdOpen(true)}
                className="neo-nav-item"
              >
                <FileText className="h-4 w-4" style={{ color: 'var(--neo-text-secondary)' }} />
                PRD
              </button>
            </div>

            <div className="neo-nav-section" style={{ flex: 1 }}>
              <div className="neo-nav-section-title">Settings</div>
              <button
                onClick={toggleTheme}
                className="neo-nav-item"
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" style={{ color: 'var(--neo-text-secondary)' }} />
                ) : (
                  <Moon className="h-4 w-4" style={{ color: 'var(--neo-text-secondary)' }} />
                )}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                onClick={exportJson}
                className="neo-nav-item"
                title="Export CRM JSON backup"
              >
                <Download className="h-4 w-4" style={{ color: 'var(--neo-text-secondary)' }} />
                Export Data
              </button>
              <button
                onClick={resetDemoData}
                className="neo-nav-item"
                title="Reset demo data"
              >
                <RotateCcw className="h-4 w-4" style={{ color: 'var(--neo-text-secondary)' }} />
                Reset Demo
              </button>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="neo-main">
          {/* Top Header */}
          <header className="neo-header">
            <div className="neo-header-left">
              <button
                className="neo-btn-icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden lg:flex neo-brand" style={{ marginLeft: 12, padding: 0, borderBottom: 'none' }}>
                <div className="neo-brand-icon">N</div>
                <div className="neo-brand-text">NEO Crm</div>
              </div>
              <div className="neo-currency-pill">
                <span>$ USD</span>
              </div>
            </div>

            <div className="neo-header-center">
              <input
                type="text"
                className="neo-search"
                placeholder="Search deals, contacts, tasks… (⌘K)"
                onFocus={() => setSpotlightOpen(true)}
              />
            </div>

            <div className="neo-header-right">
              <button
                onClick={() => setPrdOpen(true)}
                className="neo-btn-icon"
                title="View Product Requirements (PRD.md)"
              >
                <FileText className="h-4 w-4" />
              </button>
              <button
                onClick={toggleTheme}
                className="neo-btn-icon"
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <button onClick={exportJson} className="neo-btn-icon" title="Export CRM JSON backup">
                <Download className="h-4 w-4" />
              </button>
              <button onClick={resetDemoData} className="neo-btn-icon" title="Reset demo data">
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Page content */}
          <div className="neo-page-header">
            <div className="neo-page-title-group">
              <h1>{NAV_ITEMS.find((i) => i.id === activeTab)?.label}</h1>
              <p>{activeTab === 'dashboard' && 'Pipeline, tasks, and automation overview'
                || activeTab === 'deals' && 'Manage your sales pipeline and deal stages'
                || activeTab === 'contacts' && 'Customer and company contact records'
                || activeTab === 'tasks' && 'Follow-ups, calls, and to-dos'
                || activeTab === 'automations' && 'Event-driven workflow rules and execution log'}</p>
            </div>
          </div>

          {/* Active View */}
          <main>
            {activeTab === 'dashboard' && (
              <DashboardView
                onNavigate={(tab) => setActiveTab(tab)}
                onOpenNewDeal={() => setDealModal({ open: true, editing: null })}
                onOpenNewContact={() => setContactModal({ open: true, editing: null })}
                onOpenNewTask={() => setTaskModalOpen(true)}
              />
            )}

            {activeTab === 'deals' && (
              <DealsView
                onNewDeal={() => setDealModal({ open: true, editing: null })}
                onEditDeal={(deal) => setDealModal({ open: true, editing: deal as Deal })}
              />
            )}

            {activeTab === 'contacts' && (
              <ContactsView
                onNewContact={() => setContactModal({ open: true, editing: null })}
                onEditContact={(contact) => setContactModal({ open: true, editing: contact as Contact })}
                onCreateDealForContact={(contactId) =>
                  setDealModal({ open: true, editing: null, defaultContactId: contactId })
                }
              />
            )}

            {activeTab === 'tasks' && <TasksView onNewTask={() => setTaskModalOpen(true)} />}

            {activeTab === 'automations' && (
              <AutomationView onNewRule={() => setAutoModalOpen(true)} />
            )}
          </main>
        </div>
      </div>

      {/* Modals */}
      {contactModal.open && (
        <ContactModal
          initial={contactModal.editing ?? null}
          onClose={() => setContactModal({ open: false })}
        />
      )}
      {dealModal.open && (
        <DealModal
          initial={dealModal.editing ?? null}
          defaultContactId={dealModal.defaultContactId}
          onClose={() => setDealModal({ open: false })}
        />
      )}
      {taskModalOpen && <TaskModal onClose={() => setTaskModalOpen(false)} />}
      {autoModalOpen && <AutomationModal onClose={() => setAutoModalOpen(false)} />}
      {spotlightOpen && (
        <SpotlightModal
          onClose={() => setSpotlightOpen(false)}
          onNavigate={(tab) => setActiveTab(tab as NavTab)}
        />
      )}
      {prdOpen && <PrdModal onClose={() => setPrdOpen(false)} />}
    </div>
  );
};

export function App() {
  return (
    <CrmProvider>
      <NeoCrmShell />
    </CrmProvider>
  );
}

export default App;
