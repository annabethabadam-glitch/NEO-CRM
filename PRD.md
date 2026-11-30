# NEO Crm — Product Requirements Document (PRD)

**Version:** 1.1  
**Status:** Active / Implementation Ready  
**Last Updated:** 2026-11-30  
**Primary Currency:** USD (`$`)  
**Design Reference:** Zoho CRM (clean, professional, data-dense business CRM)

---

## 1. Executive Summary

**NEO Crm** is a fast, lightweight, automation-first Customer Relationship Management (CRM) web application designed for founders, freelancers, agencies, and lean sales teams who want enterprise-grade pipeline visibility without bloated setup or slow enterprise software.

Built on a zero-friction frontend stack (Vite + React + TypeScript + Tailwind CSS), NEO Crm delivers sub-2-second production builds, real-time USD (`$`) revenue tracking, built-in event-driven workflow automations, and a **clean, professional Zoho CRM-inspired interface** with sidebar navigation, data-dense tables, status badges, and dark/light themes.

---

## 2. Goals & Non-Goals

### 2.1 Goals

- **Simplicity & Speed:** Zero heavy backend setup; instant launch, crisp interactions, and fast builds (`< 3s`).
- **USD-First Financial Clarity:** All deal values, pipeline totals, weighted forecasts, and revenue KPIs formatted natively in **`$`** (USD).
- **Built-in Automation:** Eliminate repetitive manual CRM chores using automatic trigger-action workflows (auto follow-up tasks, VIP auto-tagging, deal-won onboarding triggers, and stale-deal sweeps).
- **Professional Business UI:** Zoho CRM-style layout — left sidebar navigation, top header bar, data-dense tables with zebra striping, status badges, clean cards, subtle shadows, dark/light theme support.

### 2.2 Non-Goals (v1.0)

- iPhone-style glassmorphism, Dynamic Island, aurora backdrops, or floating glass docks.
- Complex multi-tenant RBAC permissions or multi-currency FX conversion.
- Heavy external SMTP/IMAP email server integrations (simulated quick-actions and local activity logging are included instead).
- Multi-page enterprise configuration wizards.

---

## 3. Target Personas

1. **Solo Founder / Indie Maker:** Tracks inbound leads, proposals, and `$` MRR/deal closures in under 2 minutes a day.
2. **Boutique Agency / Consultant:** Manages client retainers (`$`), proposal follow-ups, and onboarding tasks automatically.
3. **Lean Sales Lead:** Monitors pipeline stages (`New Lead` → `Closed Won`), win rates, and high-value (`>= $10,000`) opportunities at a glance.

---

## 4. Design System: Zoho CRM Reference (Professional Business UI)

| Token / Element | Specification |
| --- | --- |
| **Layout** | Left sidebar navigation (collapsible on mobile), top header bar with global search, main content area with padded cards. |
| **Background** | Light mode: `#f5f7fa`; Dark mode: `#0b1020`. Clean, non-distracting canvas. |
| **Surfaces** | White/light gray cards (`#ffffff` / `#131a2e`) with 1px border (`#d8dee7` / `#23304c`) and subtle shadow. |
| **Typography** | System UI font stack (`-apple-system`, `Segoe UI`, `Roboto`, `Inter`, sans-serif), 13px base, clean hierarchy. |
| **Tabular Numerals** | `font-variant-numeric: tabular-nums` for all `$` amounts so columns align vertically. |
| **Status Badges** | Colored pills for contact status (`Lead`, `Active`, `VIP`, `Churned`) and deal stages (`New Lead`, `Qualified`, `Proposal Sent`, `Negotiation`, `Closed Won`, `Closed Lost`). |
| **Priority Badges** | `High` (red), `Medium` (amber), `Low` (gray). |
| **Tables** | Zebra-striped rows, hover state, sticky headers, compact 12px cell padding. |
| **Theme Modes** | **Dark** (default) & **Light** toggle in header. |
| **Buttons** | Primary (blue), secondary (gray), ghost (transparent) with consistent 6px border-radius. |

---

## 5. Functional Requirements

### 5.1 Dashboard (Today Overview)

- **KPI Cards (all monetary figures in `$`):**
  - **Open Pipeline (`$`):** Sum of all active deals (excluding `Closed Won` / `Closed Lost`).
  - **Closed Won Revenue (`$`):** Sum of `Closed Won` deals + win rate percentage.
  - **Weighted Forecast (`$`):** Sum of `(deal.value * stageProbability)` across open deals.
  - **Open Tasks:** Count of open tasks with overdue/today indicators.
  - **Avg Deal Value (`$`)** & **VIP Contacts** count.
- **Pipeline Breakdown:** Stage-by-stage progress bars showing `$` volume and deal count per stage.
- **Top Active Deals:** Quick-scannable list with linked contact and stage.
- **Next Follow-Ups:** Task list with due dates and auto-generated badges.
- **Activity & Automation Pulse:** Real-time feed of user actions and automated workflow executions.
- **Quick Actions:** One-click `+ New Deal`, `+ New Contact`, `+ New Task`, `Run Stale Deal Sweep`.

### 5.2 Contacts & Accounts

- Search by name, company, email, or tags; filter by status (`All`, `Lead`, `Active`, `VIP`, `Churned`).
- Contact table view displays: Name, Role, Company, Email, Status badge, Total Deal Value (`$`), and action buttons.
- **Contact 360° Slide-Over Drawer:** Clicking any contact opens their full profile with linked `$` deals, linked tasks, editable notes, and quick actions (`mailto:` email, `wa.me` WhatsApp, delete).
- Actions:
  - Create / Edit / Delete Contact.
  - CSV Import (automatically runs `Instant Lead Welcome` automation for imported leads) & CSV Export.
  - One-click `+ Create Deal` pre-linked to the contact.
- **Spotlight Search (`⌘K` / `Ctrl+K`):** Global search across Contacts, Deals (`$`), Tasks, and Automations.

### 5.3 Deals Pipeline

- **Pipeline Stages (with default win probability):**
  1. `New Lead` (15%)
  2. `Qualified` (35%)
  3. `Proposal Sent` (60%)
  4. `Negotiation` (80%)
  5. `Closed Won` (100%)
  6. `Closed Lost` (0%)
- **Dual Views:**
  - **Kanban Board:** Stage columns showing stage total (`$`), deal count, click-to-edit cards, plus quick stage-advance.
  - **Compact List View:** Sortable table for rapid scanning with inline fields.
- **Deal Card Details:** Title, `$` Amount, Linked Contact/Company, Expected Close Date, Priority badge.
- **CSV Export:** Export full USD (`$`) deal pipeline to CSV in one click.

### 5.4 Tasks & Follow-Ups

- Filterable by `All`, `Open`, `Auto-Generated`, `Completed`.
- Displays task title, due date, priority (`High`, `Medium`, `Low`), linked Contact/Deal, and an `Auto` badge when created by an automation rule.
- One-click completion checkbox with instant activity logging.

### 5.5 Automation Studio (Built-in Workflow Engine)

NEO Crm includes a live, client-side **Event-Driven Automation Engine** that intercepts CRM events (`contact_created`, `deal.created`, `deal.stage_changed`, `deal.amount_updated`, `manual.sweep`) and executes enabled rules automatically.

#### Default Pre-Built Automations

| ID | Rule Name | Trigger | Automated Action |
| --- | --- | --- | --- |
| `AUTO-01` | **Instant Lead Welcome** | New Contact created | Creates a `"Send intro email & discovery link"` task due in 1 day + logs timeline activity. |
| `AUTO-02` | **Proposal Follow-Up Timer** | Deal moves to `Proposal Sent` | Creates a `High` priority `"Follow up on proposal ($X)"` task due in 2 days. |
| `AUTO-03` | **Whale Deal VIP Escalation** | Deal value `>= $10,000` (created or edited) | Marks Deal `High` priority, upgrades linked Contact to `VIP` status + adds `Whale` tag. |
| `AUTO-04` | **Closed Won Onboarding** | Deal moves to `Closed Won` | Sets linked Contact status to `Active`, creates `"Schedule kickoff & invoice ($X)"` task due tomorrow. |
| `AUTO-05` | **Stale / High-Value Sweep** | Manual 1-click Sweep | Scans open deals in `Proposal Sent` / `Negotiation` without an open follow-up task and auto-generates urgent follow-up tasks. |

#### Custom Rule Builder

- Users can toggle any rule **Enabled / Paused**, click **Test Run** to preview/fire a rule, view the **Execution History Log** (with timestamps and affected records), and **Create Custom Rules** (choose Trigger → Condition `$` threshold/stage → Action: create task / tag contact / set priority).

---

## 6. Data Model (TypeScript Schema)

```ts
export type ContactStatus = 'Lead' | 'Active' | 'VIP' | 'Churned';
export type DealStage =
  | 'New Lead'
  | 'Qualified'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Closed Won'
  | 'Closed Lost';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Contact {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  status: ContactStatus;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number; // USD ($)
  stage: DealStage;
  contactId: string;
  priority: Priority;
  closeDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  contactId?: string;
  dealId?: string;
  autoGenerated?: boolean;
  ruleName?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'note' | 'deal' | 'contact' | 'task' | 'automation';
  message: string;
  timestamp: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger:
    | 'contact_created'
    | 'deal_stage_proposal'
    | 'deal_high_value'
    | 'deal_won'
    | 'stale_sweep';
  thresholdAmount?: number; // USD ($)
  actionTaskTitle?: string;
  actionPriority?: Priority;
  enabled: boolean;
  runsCount: number;
  lastRunAt?: string;
}
```

---

## 7. Non-Functional Requirements

- **Performance & Build Speed:** Production bundle builds in `< 5 seconds` using Vite + React + TypeScript; zero external database latency.
- **Persistence:** Automatic local persistence via `localStorage` (`neo_crm_state_v1`, `neo_crm_theme_v1`), plus one-click **Export JSON** backup and **Reset Demo Data** controls.
- **Responsiveness:** Mobile-first viewport ergonomics scaling cleanly to widescreen desktop (`1440px+`); collapsible sidebar on mobile.
- **Accessibility:** Readable contrast over surfaces, keyboard-dismissible modals (`Esc`), clear focus rings, and touch-friendly controls.

---

## 8. Future Roadmap (v1.2+)

- Optional REST/Supabase/SQLite sync adapter for multi-user teams.
- Email & Slack webhook connectors for automation actions.
- Recurring revenue (MRR/ARR) subscription tracking toggle.
- Advanced reporting (conversion rates, deal velocity, rep leaderboards).
