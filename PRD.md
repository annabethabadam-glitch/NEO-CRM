# NEO Crm — Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Active / Implementation Ready  
**Last Updated:** 2026-11-30  
**Primary Currency:** USD (`$`)  
**Design Language:** Latest iPhone Glassmorphism (iOS Liquid Glass)

---

## 1. Executive Summary

**NEO Crm** is a fast, lightweight, automation-first Customer Relationship Management (CRM) web application designed for founders, freelancers, agencies, and lean sales teams who want enterprise-grade pipeline visibility without bloated setup or slow enterprise software.

Built on a zero-friction, instant-build frontend stack (Vite + React + TypeScript + Tailwind CSS), NEO Crm delivers sub-2-second production builds, real-time USD (`$`) revenue tracking, built-in event-driven workflow automations, and an authentic **latest iPhone Glassmorphism ("Liquid Glass")** interface.

---

## 2. Goals & Non-Goals

### 2.1 Goals
- **Simplicity & Speed:** Zero heavy backend setup; instant launch, crisp interactions, and fast builds (`< 3s`).
- **USD-First Financial Clarity:** All deal values, pipeline totals, weighted forecasts, and revenue KPIs formatted natively in **`$`** (USD).
- **Built-in Automation:** Eliminate repetitive manual CRM chores using automatic trigger-action workflows (auto follow-up tasks, VIP auto-tagging, deal-won onboarding triggers, and stale-deal sweeps).
- **Latest iPhone Glassmorphism UI:** Translucent frosted-glass cards, specular edge highlights, Dynamic Island live status/automation notifications, floating glass navigation dock, and ambient aurora wallpaper depth across desktop and mobile viewports.

### 2.2 Non-Goals (v1.0)
- Complex multi-tenant RBAC permissions or multi-currency FX conversion.
- Heavy external SMTP/IMAP email server integrations (simulated quick-actions and local activity logging are included instead).
- Multi-page enterprise configuration wizards.

---

## 3. Target Personas

1. **Solo Founder / Indie Maker:** Tracks inbound leads, proposals, and `$` MRR/deal closures in under 2 minutes a day.
2. **Boutique Agency / Consultant:** Manages client retainers (`$`), proposal follow-ups, and onboarding tasks automatically.
3. **Lean Sales Lead:** Monitors pipeline stages (`New Lead` → `Closed Won`), win rates, and high-value (`>= $10,000`) opportunities at a glance.

---

## 4. Design System: Latest iPhone Glassmorphism (Liquid Glass)

| Token / Element | Specification |
| --- | --- |
| **Ambient Canvas** | Deep obsidian-indigo gradient with slow-drifting soft aurora orbs (`cyan`, `violet`, `blue`, `emerald`) behind all surfaces to give glass cards real optical depth. |
| **Primary Glass Surface** | `background: rgba(255, 255, 255, 0.08)`, `backdrop-filter: blur(28px) saturate(185%)`, inner top specular rim (`inset 0 1px 0 rgba(255,255,255,0.28)`), outer subtle border (`1px solid rgba(255,255,255,0.16)`). |
| **Elevated Modal / Pill Glass** | Higher opacity (`rgba(24, 28, 42, 0.72)`) + `blur(40px) saturate(200%)` for crisp legibility over rich backgrounds. |
| **Dynamic Island Pill** | Top-center capsule displaying live CRM status (active pipeline `$`, automation count) that expands dynamically into a live notification pill whenever an automation rule fires. |
| **Floating Glass Dock** | Bottom-floating iPhone-style translucent navigation bar on mobile & compact floating glass sidebar/pill nav on desktop. |
| **Typography** | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", system-ui, sans-serif` with tabular numerals (`tabular-nums`) for all `$` amounts. |
| **Theme Modes** | **iOS Dark Liquid Glass** (default) & **iOS Frosted Light Glass** toggle in header. |

---

## 5. Functional Requirements

### 5.1 Dashboard (Today Overview)
- **KPI Glass Cards (all monetary figures in `$`):**
  - **Open Pipeline (`$`):** Sum of all active deals (excluding `Closed Won` / `Closed Lost`).
  - **Closed Won Revenue (`$`):** Sum of `Closed Won` deals + win rate percentage.
  - **Weighted Forecast (`$`):** Sum of `(deal.value * stageProbability)` across open deals.
  - **Pending Tasks:** Count of open tasks with overdue/today indicators.
- **Pipeline Health Breakdown:** Visual stage-by-stage bar showing `$` volume and deal count per stage.
- **Automation Pulse & Recent Activity:** Real-time feed of user actions and automated workflow executions.
- **Quick Actions:** One-tap `+ New Deal`, `+ New Contact`, `+ New Task`, and `Run Stale Deal Sweep`.

### 5.2 Contacts & Accounts (with Contact 360° Glass Sheet)
- Search by name, company, email, or tag; filter by status (`All`, `Lead`, `Active`, `VIP`, `Churned`).
- Contact view displays:
  - Avatar initials with gradient glass ring, Name, Role, Company, Email, Phone, Status badge, Tags, and Total Deal Value (`$`).
- **Contact 360° Slide-Over Drawer:** Clicking any contact opens their full profile with linked `$` deals (inline stage selector), linked tasks, editable notes, and **1-Tap Follow-Up Templates** (Intro, Proposal Follow-Up `$`, VIP Check-In) with Copy & Auto-Log.
- Actions:
  - Create / Edit / Delete Contact.
  - CSV Import (automatically runs `Instant Lead Welcome` automation for imported leads) & CSV Export.
  - Quick-log a call/note activity.
  - One-click `+ Create Deal` pre-linked to the contact.
- **Spotlight Search (`⌘K` / `Ctrl+K`):** Global glass search bar across Contacts, Deals (`$`), Tasks, and Automations.

### 5.3 Deals Pipeline
- **Pipeline Stages (with default win probability):**
  1. `New Lead` (15%)
  2. `Qualified` (35%)
  3. `Proposal Sent` (60%)
  4. `Negotiation` (80%)
  5. `Closed Won` (100%)
  6. `Closed Lost` (0%)
- **Dual Views:**
  - **Kanban Board:** Stage columns showing stage total (`$`), deal count, drag-and-drop card movement, plus quick stage-advance buttons for touch/iPhone usability.
  - **Compact List View:** Sortable table/cards for rapid scanning.
- **Deal Card Details:** Title, `$` Amount, Linked Contact/Company, Expected Close Date, Priority badge, and quick stage selector.
- **CSV Export:** Export full USD (`$`) deal pipeline to CSV in one click.

### 5.4 Tasks & Follow-Ups
- Filterable by `All`, `Open`, `Completed`, `High Priority`, and `Auto-Generated`.
- Displays task title, due date, priority (`High`, `Medium`, `Low`), linked Contact/Deal, and an `Auto` badge when created by an automation rule.
- One-click completion checkbox with instant activity logging.

### 5.5 Automation Studio (Built-in Workflow Engine)
NEO Crm includes a live, client-side **Event-Driven Automation Engine** that intercepts CRM events (`contact.created`, `deal.created`, `deal.stage_changed`, `deal.amount_updated`, `manual.sweep`) and executes enabled rules automatically.

#### Default Pre-Built Automations
| ID | Rule Name | Trigger | Automated Action |
| --- | --- | --- | --- |
| `AUTO-01` | **Instant Lead Welcome** | New Contact created | Creates a `"Send intro email & discovery link"` task due in 1 day + logs timeline activity. |
| `AUTO-02` | **Proposal Follow-Up Timer** | Deal moves to `Proposal Sent` | Creates a `High` priority `"Follow up on proposal ($X)"` task due in 2 days. |
| `AUTO-03` | **Whale Deal VIP Escalation** | Deal value `>= $10,000` (created or edited) | Marks Deal `High` priority, upgrades linked Contact to `VIP` status + adds `Whale` tag, fires Dynamic Island alert. |
| `AUTO-04` | **Closed Won Onboarding** | Deal moves to `Closed Won` | Sets linked Contact status to `Active`, creates `"Schedule kickoff & invoice ($X)"` task due tomorrow. |
| `AUTO-05` | **Stale / High-Value Sweep** | Manual 1-click Sweep (or quick trigger) | Scans open deals in `Proposal Sent` / `Negotiation` without an open follow-up task and auto-generates urgent follow-up tasks. |

#### Custom Rule Builder
- Users can toggle any rule **Active / Paused**, click **Test Run** to preview/fire a rule, view the **Execution History Log** (with timestamps and affected records), and **Create Custom Rules** (choose Trigger → Condition `$` threshold/stage → Action: create task / tag contact / set priority).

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
- **Persistence:** Automatic local persistence via `localStorage` (`neo_crm_v1`), plus one-click **Export JSON** backup and **Reset Demo Data** controls.
- **Responsiveness:** Mobile-first iPhone viewport ergonomics (`375px+`) scaling cleanly to iPad and widescreen desktop (`1440px+`).
- **Accessibility:** Readable contrast over glass layers, keyboard-dismissible modals (`Esc`), clear focus rings, and touch-friendly controls (minimum `40px` tap targets).

---

## 8. Future Roadmap (v1.2+)
- Optional REST/Supabase/SQLite sync adapter for multi-user teams.
- Email & Slack webhook connectors for automation actions.
- Recurring revenue (MRR/ARR) subscription tracking toggle.
