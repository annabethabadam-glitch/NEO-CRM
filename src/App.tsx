import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckSquare,
  Download,
  FileText,
  LayoutDashboard,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import { CrmProvider, useCrm } from './context/CrmContext';
import { Contact, Deal, NavTab } from './types/crm';
import { DynamicIsland } from './components/DynamicIsland';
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

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'deals', label: 'Deals', icon: Briefcase },
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'automations', label: 'Automations', icon: Zap },
];

const NeoCrmShell: React.FC = () => {
  const { theme, toggleTheme, exportJson, resetDemoData, openTasksCount, automations } = useCrm();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Modal states
  const [contactModal, setContactModal] = useState<{ open: boolean; editing?: Contact | null }>({
    open: false,
  });
  const [dealModal, setDealModal] = useState<{
    open: boolean;
    editing?: Deal | null;
    defaultContactId?: string;
  }>({ open: false });
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [autoModalOpen, setAutoModalOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [prdOpen, setPrdOpen] = useState(false);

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
    <div className="relative min-h-screen overflow-x-hidden pb-28 sm:pb-12">
      {/* Ambient iPhone Aurora Wallpaper Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="aurora-orb absolute -top-28 -left-24 h-96 w-96 rounded-full blur-[110px]"
          style={{ background: 'var(--orb-1)' }}
        />
        <div
          className="aurora-orb-delayed absolute top-1/4 -right-24 h-[28rem] w-[28rem] rounded-full blur-[120px]"
          style={{ background: 'var(--orb-2)' }}
        />
        <div
          className="aurora-orb absolute bottom-0 left-1/4 h-80 w-80 rounded-full blur-[110px]"
          style={{ background: 'var(--orb-3)' }}
        />
        <div
          className="aurora-orb-delayed absolute -bottom-24 right-1/4 h-80 w-80 rounded-full blur-[120px]"
          style={{ background: 'var(--orb-4)' }}
        />
      </div>

      {/* Dynamic Island Notification / Live Status */}
      <DynamicIsland />

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl px-3.5 pt-16 sm:px-6 lg:px-8">
        {/* Top Glass Header */}
        <header className="liquid-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-indigo-500 to-violet-500 text-sm font-black text-white shadow-lg shadow-sky-500/30 ring-1 ring-white/30">
              N
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight">NEO Crm</span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  $ USD
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">Liquid Glass CRM</p>
            </div>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden items-center gap-1 rounded-2xl bg-white/5 p-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-500/30 to-indigo-500/30 text-white shadow-sm ring-1 ring-white/25'
                      : 'text-[var(--text-secondary)] hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                  {item.id === 'tasks' && openTasksCount > 0 && (
                    <span className="rounded-full bg-sky-500/30 px-1.5 py-0.2 text-[10px] text-sky-200">
                      {openTasksCount}
                    </span>
                  )}
                  {item.id === 'automations' && (
                    <span className="rounded-full bg-violet-500/30 px-1.5 py-0.2 text-[10px] text-violet-200">
                      {activeAutoCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Utility Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSpotlightOpen(true)}
              title="Spotlight Search (⌘K / Ctrl+K)"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white/10 px-3 py-2 text-xs font-medium transition hover:bg-white/20"
            >
              <Search className="h-3.5 w-3.5 text-sky-300" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] md:inline">
                ⌘K
              </kbd>
            </button>
            <button
              onClick={() => setPrdOpen(true)}
              title="View Product Requirements (PRD.md)"
              className="inline-flex items-center gap-1 rounded-2xl bg-white/10 px-2.5 py-2 text-xs font-medium transition hover:bg-white/20"
            >
              <FileText className="h-3.5 w-3.5 text-violet-300" />
              <span className="hidden sm:inline">PRD</span>
            </button>
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Liquid Glass`}
              className="rounded-2xl bg-white/10 p-2.5 transition hover:bg-white/20"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>
            <button
              onClick={exportJson}
              title="Export CRM JSON backup"
              className="rounded-2xl bg-white/10 p-2.5 transition hover:bg-white/20"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={resetDemoData}
              title="Reset demo data"
              className="rounded-2xl bg-white/10 p-2.5 transition hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Active View */}
        <main>
          {activeTab === 'dashboard' && (
            <DashboardView
              onNavigate={setActiveTab}
              onOpenNewDeal={() => setDealModal({ open: true, editing: null })}
              onOpenNewContact={() => setContactModal({ open: true, editing: null })}
              onOpenNewTask={() => setTaskModalOpen(true)}
            />
          )}

          {activeTab === 'deals' && (
            <DealsView
              onNewDeal={() => setDealModal({ open: true, editing: null })}
              onEditDeal={(deal) => setDealModal({ open: true, editing: deal })}
            />
          )}

          {activeTab === 'contacts' && (
            <ContactsView
              onNewContact={() => setContactModal({ open: true, editing: null })}
              onEditContact={(contact) => setContactModal({ open: true, editing: contact })}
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

      {/* Floating iPhone Glass Dock (Mobile + Tablet) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5 lg:hidden liquid-dock"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-full px-3.5 py-2 text-[10px] font-semibold transition ${
                isActive
                  ? 'bg-gradient-to-b from-sky-500/35 to-indigo-500/35 text-white ring-1 ring-white/30'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {contactModal.open && (
        <ContactModal
          initial={contactModal.editing}
          onClose={() => setContactModal({ open: false })}
        />
      )}
      {dealModal.open && (
        <DealModal
          initial={dealModal.editing}
          defaultContactId={dealModal.defaultContactId}
          onClose={() => setDealModal({ open: false })}
        />
      )}
      {taskModalOpen && <TaskModal onClose={() => setTaskModalOpen(false)} />}
      {autoModalOpen && <AutomationModal onClose={() => setAutoModalOpen(false)} />}
      {spotlightOpen && (
        <SpotlightModal
          onClose={() => setSpotlightOpen(false)}
          onNavigate={(tab) => setActiveTab(tab)}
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
