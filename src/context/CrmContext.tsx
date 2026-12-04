import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AutomationRule,
  Contact,
  Deal,
  DealStage,
  DynamicIslandToast,
  Priority,
  Task,
} from '../types/crm';
import {
  SEED_ACTIVITIES,
  SEED_AUTOMATIONS,
  SEED_CONTACTS,
  SEED_DEALS,
  SEED_TASKS,
} from '../data/seedData';
import { addDaysISO, formatUSD, STAGE_PROBABILITY, uid } from '../utils/format';

const STORAGE_KEY = 'neo_crm_state_v1';
const THEME_KEY = 'neo_crm_theme_v1';

interface PersistedState {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  automations: AutomationRule[];
  activities: Activity[];
}

interface CrmContextValue {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  automations: AutomationRule[];
  activities: Activity[];
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  toast: DynamicIslandToast | null;
  dismissToast: () => void;
  // Metrics
  openPipelineValue: number;
  closedWonValue: number;
  weightedForecastValue: number;
  winRate: number;
  openTasksCount: number;
  // Contact actions
  addContact: (input: Omit<Contact, 'id' | 'createdAt'>) => Contact;
  updateContact: (id: string, patch: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
  // Deal actions
  addDeal: (input: Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>) => Deal;
  updateDeal: (id: string, patch: Partial<Deal>) => void;
  moveDealStage: (id: string, stage: DealStage) => void;
  deleteDeal: (id: string) => void;
  // Task actions
  addTask: (input: Omit<Task, 'id' | 'createdAt'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  // Activity actions
  logActivity: (type: Activity['type'], message: string) => void;
  // Automation actions
  toggleAutomation: (id: string) => void;
  addAutomationRule: (input: {
    name: string;
    description: string;
    trigger: AutomationRule['trigger'];
    thresholdAmount?: number;
    actionTaskTitle?: string;
    actionPriority?: Priority;
  }) => void;
  deleteAutomationRule: (id: string) => void;
  runStaleSweep: () => number;
  testAutomationRule: (id: string) => void;
  // Data utilities
  resetDemoData: () => void;
  exportJson: () => void;
}

const CrmContext = createContext<CrmContextValue | undefined>(undefined);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.contacts) &&
        Array.isArray(parsed.deals) &&
        Array.isArray(parsed.tasks) &&
        Array.isArray(parsed.automations) &&
        Array.isArray(parsed.activities)
      ) {
        return parsed as PersistedState;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    contacts: SEED_CONTACTS,
    deals: SEED_DEALS,
    tasks: SEED_TASKS,
    automations: SEED_AUTOMATIONS,
    activities: SEED_ACTIVITIES,
  };
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [toast, setToast] = useState<DynamicIslandToast | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const pushToast = (
    title: string,
    subtitle: string,
    tone: DynamicIslandToast['tone'] = 'info'
  ) => {
    setToast({ id: uid('toast'), title, subtitle, tone });
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const addContact: CrmContextValue['addContact'] = (input) => {
    const now = new Date().toISOString();
    const newContact: Contact = {
      ...input,
      id: uid('c'),
      createdAt: now,
    };

    let autoTasksToAdd: Task[] = [];
    let autoActivities: Activity[] = [
      {
        id: uid('act'),
        type: 'contact',
        message: `Added contact ${newContact.name} (${newContact.company || 'Independent'})`,
        timestamp: now,
      },
    ];
    let firedRuleNames: string[] = [];

    setState((prev) => {
      const updatedAutomations = prev.automations.map((rule) => {
        if (rule.enabled && rule.trigger === 'contact_created') {
          firedRuleNames.push(rule.name);
          const taskTitle = `${rule.actionTaskTitle || 'Send intro email'} — ${newContact.name}`;
          autoTasksToAdd.push({
            id: uid('t'),
            title: taskTitle,
            dueDate: addDaysISO(1),
            priority: rule.actionPriority || 'Medium',
            completed: false,
            contactId: newContact.id,
            autoGenerated: true,
            ruleName: rule.name,
            createdAt: now,
          });
          autoActivities.unshift({
            id: uid('act'),
            type: 'automation',
            message: `${rule.name} created follow-up task for ${newContact.name}`,
            timestamp: now,
          });
          return { ...rule, runsCount: rule.runsCount + 1, lastRunAt: now };
        }
        return rule;
      });

      return {
        ...prev,
        contacts: [newContact, ...prev.contacts],
        tasks: [...autoTasksToAdd, ...prev.tasks],
        automations: updatedAutomations,
        activities: [...autoActivities, ...prev.activities].slice(0, 60),
      };
    });

    if (firedRuleNames.length > 0) {
      pushToast(
        `Automation: ${firedRuleNames[0]}`,
        `Created intro task for ${newContact.name}`,
        'automation'
      );
    } else {
      pushToast('Contact Saved', `${newContact.name} added to NEO Crm`, 'success');
    }

    return newContact;
  };

  const updateContact: CrmContextValue['updateContact'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    pushToast('Contact Updated', 'Changes saved cleanly', 'info');
  };

  const deleteContact: CrmContextValue['deleteContact'] = (id) => {
    setState((prev) => {
      const target = prev.contacts.find((c) => c.id === id);
      return {
        ...prev,
        contacts: prev.contacts.filter((c) => c.id !== id),
        deals: prev.deals.filter((d) => d.contactId !== id),
        tasks: prev.tasks.filter((t) => t.contactId !== id),
        activities: target
          ? [
              {
                id: uid('act'),
                type: 'contact' as const,
                message: `Removed contact ${target.name}`,
                timestamp: new Date().toISOString(),
              },
              ...prev.activities,
            ].slice(0, 60)
          : prev.activities,
      };
    });
    pushToast('Contact Removed', 'Associated deals & tasks cleaned up', 'info');
  };

  const applyDealAutomations = (
    deal: Deal,
    prevState: PersistedState,
    isNew: boolean,
    stageChanged: boolean
  ): {
    nextDeal: Deal;
    contacts: Contact[];
    tasks: Task[];
    automations: AutomationRule[];
    activities: Activity[];
    toastPayload: { title: string; subtitle: string; tone: DynamicIslandToast['tone'] } | null;
  } => {
    const now = new Date().toISOString();
    let nextDeal = { ...deal };
    let contacts = [...prevState.contacts];
    let newTasks: Task[] = [];
    let newActivities: Activity[] = [];
    let toastPayload: { title: string; subtitle: string; tone: DynamicIslandToast['tone'] } | null =
      null;

    const linkedContact = contacts.find((c) => c.id === nextDeal.contactId);

    const automations = prevState.automations.map((rule) => {
      if (!rule.enabled) return rule;

      // 1. Whale / High-Value Deal Escalation
      if (
        rule.trigger === 'deal_high_value' &&
        nextDeal.value >= (rule.thresholdAmount ?? 10000) &&
        (isNew || nextDeal.priority !== 'High' || (linkedContact && linkedContact.status !== 'VIP'))
      ) {
        nextDeal.priority = rule.actionPriority || 'High';
        if (linkedContact) {
          contacts = contacts.map((c) =>
            c.id === linkedContact.id
              ? {
                  ...c,
                  status: c.status === 'Active' || c.status === 'Lead' ? 'VIP' : c.status,
                  tags: c.tags.includes('Whale') ? c.tags : [...c.tags, 'Whale'],
                }
              : c
          );
        }
        newActivities.unshift({
          id: uid('act'),
          type: 'automation',
          message: `${rule.name} escalated ${nextDeal.title} (${formatUSD(nextDeal.value)}) to VIP`,
          timestamp: now,
        });
        toastPayload = {
          title: `VIP Whale Alert • ${formatUSD(nextDeal.value)}`,
          subtitle: `${linkedContact?.name || nextDeal.title} upgraded to VIP`,
          tone: 'vip',
        };
        return { ...rule, runsCount: rule.runsCount + 1, lastRunAt: now };
      }

      // 2. Proposal Sent Follow-up
      if (
        rule.trigger === 'deal_stage_proposal' &&
        (stageChanged || isNew) &&
        nextDeal.stage === 'Proposal Sent'
      ) {
        newTasks.push({
          id: uid('t'),
          title: `${rule.actionTaskTitle || 'Follow up on proposal'} (${formatUSD(nextDeal.value)}) — ${linkedContact?.company || nextDeal.title}`,
          dueDate: addDaysISO(2),
          priority: rule.actionPriority || 'High',
          completed: false,
          contactId: nextDeal.contactId,
          dealId: nextDeal.id,
          autoGenerated: true,
          ruleName: rule.name,
          createdAt: now,
        });
        newActivities.unshift({
          id: uid('act'),
          type: 'automation',
          message: `${rule.name} scheduled ${formatUSD(nextDeal.value)} follow-up for ${nextDeal.title}`,
          timestamp: now,
        });
        toastPayload = {
          title: `Automation: ${rule.name}`,
          subtitle: `Follow-up task added for ${formatUSD(nextDeal.value)} deal`,
          tone: 'automation',
        };
        return { ...rule, runsCount: rule.runsCount + 1, lastRunAt: now };
      }

      // 3. Closed Won Onboarding
      if (
        rule.trigger === 'deal_won' &&
        (stageChanged || isNew) &&
        nextDeal.stage === 'Closed Won'
      ) {
        if (linkedContact) {
          contacts = contacts.map((c) =>
            c.id === linkedContact.id && c.status === 'Lead' ? { ...c, status: 'Active' } : c
          );
        }
        newTasks.push({
          id: uid('t'),
          title: `${rule.actionTaskTitle || 'Schedule kickoff & invoice'} (${formatUSD(nextDeal.value)}) — ${linkedContact?.name || nextDeal.title}`,
          dueDate: addDaysISO(1),
          priority: rule.actionPriority || 'High',
          completed: false,
          contactId: nextDeal.contactId,
          dealId: nextDeal.id,
          autoGenerated: true,
          ruleName: rule.name,
          createdAt: now,
        });
        newActivities.unshift({
          id: uid('act'),
          type: 'automation',
          message: `${rule.name} triggered onboarding for ${nextDeal.title} (${formatUSD(nextDeal.value)})`,
          timestamp: now,
        });
        toastPayload = {
          title: `Deal Won • ${formatUSD(nextDeal.value)}`,
          subtitle: `Onboarding task created automatically`,
          tone: 'success',
        };
        return { ...rule, runsCount: rule.runsCount + 1, lastRunAt: now };
      }

      return rule;
    });

    return {
      nextDeal,
      contacts,
      tasks: [...newTasks, ...prevState.tasks],
      automations,
      activities: [...newActivities, ...prevState.activities].slice(0, 60),
      toastPayload,
    };
  };

  const addDeal: CrmContextValue['addDeal'] = (input) => {
    const now = new Date().toISOString();
    const baseDeal: Deal = {
      ...input,
      id: uid('d'),
      createdAt: now,
      updatedAt: now,
    };

    let pendingToast: { title: string; subtitle: string; tone: DynamicIslandToast['tone'] } = {
      title: `Deal Created • ${formatUSD(baseDeal.value)}`,
      subtitle: `${baseDeal.title} (${baseDeal.stage})`,
      tone: 'success',
    };

    setState((prev) => {
      const baseActivity: Activity = {
        id: uid('act'),
        type: 'deal',
        message: `Created deal ${baseDeal.title} (${formatUSD(baseDeal.value)}) in ${baseDeal.stage}`,
        timestamp: now,
      };
      const result = applyDealAutomations(
        baseDeal,
        { ...prev, activities: [baseActivity, ...prev.activities] },
        true,
        true
      );
      if (result.toastPayload) {
        pendingToast = result.toastPayload;
      }
      return {
        ...prev,
        deals: [result.nextDeal, ...prev.deals],
        contacts: result.contacts,
        tasks: result.tasks,
        automations: result.automations,
        activities: result.activities,
      };
    });

    pushToast(pendingToast.title, pendingToast.subtitle, pendingToast.tone);
    return baseDeal;
  };

  const updateDeal: CrmContextValue['updateDeal'] = (id, patch) => {
    const now = new Date().toISOString();
    let pendingToast: { title: string; subtitle: string; tone: DynamicIslandToast['tone'] } | null =
      null;

    setState((prev) => {
      const existing = prev.deals.find((d) => d.id === id);
      if (!existing) return prev;
      const merged: Deal = { ...existing, ...patch, updatedAt: now };
      const stageChanged = patch.stage !== undefined && patch.stage !== existing.stage;
      const result = applyDealAutomations(merged, prev, false, stageChanged);
      pendingToast = result.toastPayload || {
        title: 'Deal Updated',
        subtitle: `${merged.title} • ${formatUSD(merged.value)}`,
        tone: 'info',
      };

      return {
        ...prev,
        deals: prev.deals.map((d) => (d.id === id ? result.nextDeal : d)),
        contacts: result.contacts,
        tasks: result.tasks,
        automations: result.automations,
        activities: result.activities,
      };
    });

    if (pendingToast) {
      const t = pendingToast as { title: string; subtitle: string; tone: DynamicIslandToast['tone'] };
      pushToast(t.title, t.subtitle, t.tone);
    }
  };

  const moveDealStage: CrmContextValue['moveDealStage'] = (id, stage) => {
    const now = new Date().toISOString();
    let pendingToast: { title: string; subtitle: string; tone: DynamicIslandToast['tone'] } | null =
      null;

    setState((prev) => {
      const existing = prev.deals.find((d) => d.id === id);
      if (!existing || existing.stage === stage) return prev;

      const updated: Deal = { ...existing, stage, updatedAt: now };
      const moveActivity: Activity = {
        id: uid('act'),
        type: 'deal',
        message: `${updated.title} (${formatUSD(updated.value)}) moved to ${stage}`,
        timestamp: now,
      };

      const result = applyDealAutomations(
        updated,
        { ...prev, activities: [moveActivity, ...prev.activities] },
        false,
        true
      );

      pendingToast = result.toastPayload || {
        title: `Moved to ${stage}`,
        subtitle: `${updated.title} • ${formatUSD(updated.value)}`,
        tone: stage === 'Closed Won' ? 'success' : 'info',
      };

      return {
        ...prev,
        deals: prev.deals.map((d) => (d.id === id ? result.nextDeal : d)),
        contacts: result.contacts,
        tasks: result.tasks,
        automations: result.automations,
        activities: result.activities,
      };
    });

    if (pendingToast) {
      const t = pendingToast as { title: string; subtitle: string; tone: DynamicIslandToast['tone'] };
      pushToast(t.title, t.subtitle, t.tone);
    }
  };

  const deleteDeal: CrmContextValue['deleteDeal'] = (id) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.filter((d) => d.id !== id),
      tasks: prev.tasks.filter((t) => t.dealId !== id),
    }));
    pushToast('Deal Deleted', 'Pipeline totals updated', 'info');
  };

  const addTask: CrmContextValue['addTask'] = (input) => {
    const now = new Date().toISOString();
    const task: Task = { ...input, id: uid('t'), createdAt: now };
    setState((prev) => ({
      ...prev,
      tasks: [task, ...prev.tasks],
      activities: [
        {
          id: uid('act'),
          type: 'task' as const,
          message: `Created task: ${task.title}`,
          timestamp: now,
        },
        ...prev.activities,
      ].slice(0, 60),
    }));
    pushToast('Task Scheduled', task.title, 'success');
  };

  const toggleTask: CrmContextValue['toggleTask'] = (id) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      if (!target) return prev;
      const nextCompleted = !target.completed;
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)),
        activities: nextCompleted
          ? [
              {
                id: uid('act'),
                type: 'task' as const,
                message: `Completed task: ${target.title}`,
                timestamp: now,
              },
              ...prev.activities,
            ].slice(0, 60)
          : prev.activities,
      };
    });
  };

  const deleteTask: CrmContextValue['deleteTask'] = (id) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const logActivity: CrmContextValue['logActivity'] = (type, message) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      activities: [{ id: uid('act'), type, message, timestamp: now }, ...prev.activities].slice(0, 60),
    }));
    pushToast('Activity Logged', message, 'info');
  };

  const toggleAutomation: CrmContextValue['toggleAutomation'] = (id) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
    }));
  };

  const addAutomationRule: CrmContextValue['addAutomationRule'] = (input) => {
    const rule: AutomationRule = {
      id: uid('auto'),
      name: input.name,
      description: input.description,
      trigger: input.trigger,
      thresholdAmount: input.thresholdAmount,
      actionTaskTitle: input.actionTaskTitle,
      actionPriority: input.actionPriority || 'High',
      enabled: true,
      runsCount: 0,
    };
    setState((prev) => ({
      ...prev,
      automations: [rule, ...prev.automations],
      activities: [
        {
          id: uid('act'),
          type: 'automation' as const,
          message: `Created automation rule "${rule.name}"`,
          timestamp: new Date().toISOString(),
        },
        ...prev.activities,
      ].slice(0, 60),
    }));
    pushToast('Rule Activated', `${rule.name} is now live`, 'automation');
  };

  const deleteAutomationRule: CrmContextValue['deleteAutomationRule'] = (id) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.filter((a) => a.id !== id),
    }));
  };

  const runStaleSweep: CrmContextValue['runStaleSweep'] = () => {
    const now = new Date().toISOString();
    let createdCount = 0;

    setState((prev) => {
      const sweepRule = prev.automations.find((a) => a.trigger === 'stale_sweep');
      const openTasksByDeal = new Set(
        prev.tasks.filter((t) => !t.completed && t.dealId).map((t) => t.dealId as string)
      );
      const needyDeals = prev.deals.filter(
        (d) =>
          (d.stage === 'Proposal Sent' || d.stage === 'Negotiation' || d.stage === 'Qualified') &&
          !openTasksByDeal.has(d.id)
      );

      if (needyDeals.length === 0) {
        return prev;
      }

      createdCount = needyDeals.length;
      const newTasks: Task[] = needyDeals.map((d) => ({
        id: uid('t'),
        title: `${sweepRule?.actionTaskTitle || 'Urgent check-in on active deal'}: ${d.title} (${formatUSD(d.value)})`,
        dueDate: addDaysISO(0),
        priority: sweepRule?.actionPriority || 'High',
        completed: false,
        contactId: d.contactId,
        dealId: d.id,
        autoGenerated: true,
        ruleName: sweepRule?.name || 'Stale Deal Sweep',
        createdAt: now,
      }));

      const sweepActivity: Activity = {
        id: uid('act'),
        type: 'automation',
        message: `Stale Deal Sweep generated ${needyDeals.length} follow-up task${needyDeals.length > 1 ? 's' : ''}`,
        timestamp: now,
      };

      return {
        ...prev,
        tasks: [...newTasks, ...prev.tasks],
        automations: prev.automations.map((a) =>
          a.trigger === 'stale_sweep'
            ? { ...a, runsCount: a.runsCount + 1, lastRunAt: now }
            : a
        ),
        activities: [sweepActivity, ...prev.activities].slice(0, 60),
      };
    });

    if (createdCount > 0) {
      pushToast(
        'Stale Deal Sweep Complete',
        `Created ${createdCount} urgent follow-up task${createdCount > 1 ? 's' : ''}`,
        'automation'
      );
    } else {
      pushToast('Pipeline Healthy', 'All active deals already have open follow-up tasks', 'success');
    }

    return createdCount;
  };

  const testAutomationRule: CrmContextValue['testAutomationRule'] = (id) => {
    const now = new Date().toISOString();
    let ruleTitle = '';
    setState((prev) => {
      const rule = prev.automations.find((a) => a.id === id);
      if (!rule) return prev;
      ruleTitle = rule.name;
      const sampleDeal = prev.deals.find((d) => d.stage !== 'Closed Lost') || prev.deals[0];
      const sampleContact = prev.contacts[0];

      const testTask: Task = {
        id: uid('t'),
        title: `[Test Run] ${rule.actionTaskTitle || rule.name}${sampleDeal ? ` — ${sampleDeal.title} (${formatUSD(sampleDeal.value)})` : ''}`,
        dueDate: addDaysISO(1),
        priority: rule.actionPriority || 'High',
        completed: false,
        contactId: sampleContact?.id,
        dealId: sampleDeal?.id,
        autoGenerated: true,
        ruleName: rule.name,
        createdAt: now,
      };

      return {
        ...prev,
        tasks: [testTask, ...prev.tasks],
        automations: prev.automations.map((a) =>
          a.id === id ? { ...a, runsCount: a.runsCount + 1, lastRunAt: now } : a
        ),
        activities: [
          {
            id: uid('act'),
            type: 'automation' as const,
            message: `Manual test run executed "${rule.name}"`,
            timestamp: now,
          },
          ...prev.activities,
        ].slice(0, 60),
      };
    });

    if (ruleTitle) {
      pushToast(`Tested: ${ruleTitle}`, 'Simulated trigger & logged automated task', 'automation');
    }
  };

  const resetDemoData = () => {
    const fresh: PersistedState = {
      contacts: SEED_CONTACTS,
      deals: SEED_DEALS,
      tasks: SEED_TASKS,
      automations: SEED_AUTOMATIONS,
      activities: SEED_ACTIVITIES,
    };
    setState(fresh);
    pushToast('Demo Data Restored', 'NEO Crm reset to clean starter data', 'info');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neo-crm-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup Exported', 'Downloaded NEO Crm JSON snapshot', 'success');
  };

  const metrics = useMemo(() => {
    const openDeals = state.deals.filter(
      (d) => d.stage !== 'Closed Won' && d.stage !== 'Closed Lost'
    );
    const closedWon = state.deals.filter((d) => d.stage === 'Closed Won');
    const closedTotal = state.deals.filter(
      (d) => d.stage === 'Closed Won' || d.stage === 'Closed Lost'
    );

    const openPipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);
    const closedWonValue = closedWon.reduce((sum, d) => sum + d.value, 0);
    const weightedForecastValue = openDeals.reduce(
      (sum, d) => sum + d.value * (STAGE_PROBABILITY[d.stage] ?? 0.25),
      0
    );
    const winRate =
      closedTotal.length > 0 ? Math.round((closedWon.length / closedTotal.length) * 100) : 100;
    const openTasksCount = state.tasks.filter((t) => !t.completed).length;

    return {
      openPipelineValue,
      closedWonValue,
      weightedForecastValue,
      winRate,
      openTasksCount,
    };
  }, [state.deals, state.tasks]);

  return (
    <CrmContext.Provider
      value={{
        contacts: state.contacts,
        deals: state.deals,
        tasks: state.tasks,
        automations: state.automations,
        activities: state.activities,
        theme,
        toggleTheme,
        toast,
        dismissToast: () => setToast(null),
        ...metrics,
        addContact,
        updateContact,
        deleteContact,
        addDeal,
        updateDeal,
        moveDealStage,
        deleteDeal,
        addTask,
        toggleTask,
        deleteTask,
        logActivity,
        toggleAutomation,
        addAutomationRule,
        deleteAutomationRule,
        runStaleSweep,
        testAutomationRule,
        resetDemoData,
        exportJson,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
