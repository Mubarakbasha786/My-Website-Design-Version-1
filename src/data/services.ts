export interface ServiceDocument {
  title: string;
  preview: string;
}

export interface ServiceFlowStep {
  stepNumber: string;
  label: string;
  detail: string;
}

export interface ServiceBlueprint {
  id: string;
  title: string;
  tags: string[];
  summary: string;
  bullets?: string[];
  documents: ServiceDocument[];
  steps: [
    ServiceFlowStep,
    ServiceFlowStep,
    ServiceFlowStep,
    ServiceFlowStep,
  ];
  presetService: string;
  presetNote: string;
}

export const SERVICE_BLUEPRINTS: ServiceBlueprint[] = [
  {
    id: 'ai-agents',
    title: 'AI agents',
    tags: ['AI agents', 'Zoho CRM, Books, Creator', 'Approval rules'],
    summary:
      'One agent for a small team, or several agents across departments in a larger business. Each one connects to your Zoho apps, follows your rules and asks a person before anything sensitive happens.',
    bullets: [
      'Sorts new leads and requests and sends them to the right owner',
      'Sends invoice and payment reminders on schedule',
      'Keeps CRM, Books and Inventory records up to date',
      'Writes daily and weekly summaries from your data',
      'Hands approvals and exceptions to a person',
    ],
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Defines which routine steps the agent automates and which actions require human sign-off.',
      },
      {
        title: 'Architecture Note',
        preview:
          'High-level flow showing how CRM, Books, Inventory, and Creator exchange validated updates.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Example trigger-to-approval path for inbound lead triage and overdue invoice follow-up.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers rule boundaries, exception handling, user permissions, and handover testing.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Teams lose hours every week triaging incoming leads, chasing overdue invoices, cross-updating records across Zoho apps, and compiling status summaries manually.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I map repetitive decision rules separately from sensitive approvals, define strict data boundaries inside your Zoho account, and design clear escalation points for exceptions.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Connected workflow agents powered by Deluge orchestration, REST APIs, and approval rules linking Zoho CRM, Zoho Books, Zoho Inventory, and Zoho Creator—with automated digests and human-in-the-loop checkpoints.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Routine sorting, payment reminders, and record syncs run reliably without manual chasing, while staff focus on approvals, exceptions, and customer conversations.',
      },
    ],
    presetService: 'AI agent',
    presetNote:
      'I would like to discuss setting up an AI agent for our daily Zoho workflow.',
  },
  {
    id: 'custom-creator-apps',
    title: 'Custom Creator apps',
    tags: ['Zoho Creator', 'Portals', 'Approvals'],
    summary:
      'Forms, approval flows, customer portals and dashboards built around how your company actually works.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Outlines modules, user roles, core forms, and approval hierarchy tailored to your workflow.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Data model summary showing parent-child relationships, lookup tables, and portal access.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Step-by-step request submission, validation, multi-level approval, and status notification flow.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Lists screens, Deluge scripts, reports, portal permissions, and team UAT steps.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Off-the-shelf software does not match your real operational steps, leaving teams relying on fragile spreadsheets, manual approvals, and status updates over chat.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I break down each process with the people using it daily, structure clean relational tables, and deliver working screens early so the app feels natural from day one.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Purpose-built Zoho Creator applications with validated forms, role-based access, customer/partner portals, Deluge approval and notification logic, and live operational dashboards.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Data lives in one structured system with full audit visibility, fewer manual errors, and faster request turnaround across teams and external partners.',
      },
    ],
    presetService: 'Creator app',
    presetNote:
      'I would like to discuss a custom Zoho Creator app, portal, or approval workflow.',
  },
  {
    id: 'crm-sales-automation',
    title: 'CRM and sales automation',
    tags: ['Zoho CRM', 'Deluge', 'Workflows'],
    summary:
      'Lead routing, deal stages and follow-up rules written in Deluge so nothing waits on a person.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Defines pipeline stages, lead qualification fields, ownership rules, and SLA follow-up targets.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Mapping of CRM modules, custom functions, blueprint transitions, and linked downstream apps.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Inbound enquiry capture, auto-assignment, staged reminders, and deal conversion automation.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers layouts, Deluge custom functions, email templates, dashboards, and sales handover.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'New leads slip through the cracks, follow-ups depend on memory, and managers lack a clear, consistent view of active deals across the sales pipeline.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I simplify the sales stages to match how deals genuinely close, establish clean qualification criteria, and automate ownership and reminder triggers end to end.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Configured Zoho CRM pipelines, blueprints, validation rules, and Deluge functions that route enquiries automatically, schedule follow-ups, and sync approved deals with Books or Creator.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Every enquiry reaches the right owner immediately, follow-ups happen on schedule, and sales leadership gets accurate pipeline reporting without manual updates.',
      },
    ],
    presetService: 'CRM setup',
    presetNote:
      'I would like to discuss Zoho CRM setup, lead routing, and sales automation.',
  },
  {
    id: 'books-inventory',
    title: 'Books and Inventory',
    tags: ['Zoho Books', 'Zoho Inventory', 'Invoicing'],
    summary:
      'Invoicing, purchasing and stock set up to match your chart of accounts and warehouse flow.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Aligns invoicing rules, purchase approvals, tax settings, and multi-location stock policies.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Chart of accounts alignment and synchronization map between CRM, Books, and Inventory.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Quote-to-order, reorder alert, goods receipt, and automated invoice/payment tracking flow.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Includes opening balances, item catalog structure, templates, roles, and reconciliation checks.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Disconnected stock sheets and manual invoicing create double entry, delayed billing, inaccurate stock counts, and slow month-end reconciliation.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I align item masters, warehouses, and chart of accounts with your accounting practices first, then connect purchasing and sales documents to reduce retyping.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Zoho Books and Zoho Inventory configured with custom invoice/PO templates, approval rules, reorder thresholds, tax mapping, and Deluge bridges to approved orders in CRM or Creator.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Approved orders flow cleanly into invoices and live stock balances, giving finance and warehouse teams one accurate set of numbers and faster billing cycles.',
      },
    ],
    presetService: 'Books and Inventory',
    presetNote:
      'I would like to discuss setting up Zoho Books and Zoho Inventory for our finance and stock workflow.',
  },
  {
    id: 'zoho-one-rollout',
    title: 'Zoho One rollout',
    tags: ['Zoho One', 'App setup', 'Team training'],
    summary:
      'Choosing, configuring and connecting the right apps so every team works from one set of records.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Prioritized rollout roadmap identifying only the Zoho One apps your teams actually need.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Cross-app integration overview keeping customer, order, and finance records synchronized.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'End-to-end record journey from initial lead through delivery, billing, and post-sale support.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Phased setup tasks, role permissions, data hygiene rules, training sessions, and launch support.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Departments operate in separate tools with duplicated customer records, inconsistent processes, and too many unused apps inside an unconfigured Zoho One license.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I roll out Zoho One in clear phases—starting with core revenue and operations apps so each department adopts a clean, connected system without disruption.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Configured Zoho One suite combining CRM, Books, Inventory, Creator, and supporting apps with shared master records, unified permissions, and custom cross-app Deluge syncs.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Sales, operations, and finance work from one reliable source of truth, eliminating duplicate entry and giving management clear company-wide visibility.',
      },
    ],
    presetService: 'Zoho One rollout',
    presetNote:
      'I would like to discuss planning and rolling out Zoho One across our team.',
  },
  {
    id: 'local-to-cloud-migration',
    title: 'Local-to-cloud migration',
    tags: ['Data migration', 'Manual to cloud'],
    summary:
      'Moving data and daily routines from desktop software, spreadsheets and paper to Zoho, with your team trained to use it.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Migration scope outlining legacy sources, cleanup priorities, cutover window, and training plan.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Field-by-field mapping plan translating desktop/Excel schemas into clean Zoho modules.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Extract, clean, trial import, spot-check verification, final cutover, and post-launch review.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Record counts, duplicate handling, balance verification, user onboarding, and rollback safety.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Critical history sits locked in desktop software, shared Excel files, or paper registers—limiting remote access, creating version conflicts, and slowing daily work.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I audit and clean source files first, run trial imports to catch edge cases early, and reconcile imported totals against your originals before switching teams over.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Structured data migration scripts and import mappings into Zoho Creator, CRM, Books, or Inventory—recreating essential daily routines as cloud workflows with role-based access.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Your team moves safely to a single cloud workspace with verified historical records, no conflicting spreadsheet copies, and confident day-one adoption.',
      },
    ],
    presetService: 'Migration to Zoho',
    presetNote:
      'I would like to discuss migrating our data and workflows from spreadsheets or local software to Zoho.',
  },
  {
    id: 'third-party-integrations',
    title: 'Third-party integrations',
    tags: ['REST APIs', 'Webhooks', 'Custom connectors'],
    summary:
      'API and webhook connections between Zoho and the other tools your business already depends on.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Defines connected systems, sync direction, trigger events, and failure handling expectations.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Endpoint, authentication (OAuth/API key), payload mapping, and retry/logging overview.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Event-driven webhook or scheduled API pull pushing validated updates into Zoho.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers rate limits, error alerts, idempotency checks, test payloads, and handover notes.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Staff repeatedly export CSVs and copy updates between Zoho and external e-commerce, payment, messaging, or ERP tools, leading to delays and mismatched records.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I review both APIs carefully, map unique record IDs to prevent duplicates, and design clear error logging so failed syncs are easy to spot and retry.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Custom REST API connectors, webhooks, OAuth connections, and Deluge middleware that exchange real-time or scheduled payloads securely between Zoho and external platforms.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Data flows automatically across your business stack with fewer manual touchpoints, timely alerts on exceptions, and consistent records everywhere.',
      },
    ],
    presetService: 'Integration',
    presetNote:
      'I would like to discuss integrating Zoho with our third-party tools via API or webhooks.',
  },
];

export const SERVICE_BLUEPRINTS_BY_ID: Record<string, ServiceBlueprint> =
  Object.fromEntries(SERVICE_BLUEPRINTS.map((item) => [item.id, item]));

export const SOLUTION_BLUEPRINTS: ServiceBlueprint[] = [
  {
    id: 'order-to-invoice',
    title: 'Order-to-invoice automation',
    tags: ['Creator', 'Books', 'Inventory'],
    summary:
      'Approved orders create invoices and update stock without retyping. Replaces copying orders between sheets and accounting.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Maps how an approved sales order flows into billing, tax calculation, and stock deduction.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Field-level sync overview linking Zoho Creator, Zoho Books, and Zoho Inventory records.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Approval trigger, invoice generation, stock reservation, and customer PDF dispatch path.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers duplicate protection, tax mapping, partial fulfillment, and reconciliation tests.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Teams repeatedly copy approved orders from spreadsheets into accounting software and manually adjust warehouse stock, causing delays and billing errors.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I standardize item SKUs, tax rules, and order approval states first so every downstream document pulls verified values from a single source.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Zoho Creator order module connected via Deluge to Zoho Books and Zoho Inventory—automatically drafting/issuing invoices and reserving or deducting stock upon approval.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Zero manual retyping between sales, warehouse, and accounts—invoices go out faster and stock counts stay aligned with real orders.',
      },
    ],
    presetService: 'Books and Inventory',
    presetNote:
      'I would like to discuss automating our order-to-invoice and stock update workflow.',
  },
  {
    id: 'lead-to-deal-pipeline',
    title: 'Lead-to-deal pipeline',
    tags: ['CRM', 'Deluge'],
    summary:
      'New enquiries are routed, followed up on time and tracked through every deal stage. Replaces lead lists in email and spreadsheets.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Defines lead sources, qualification rules, assignment logic, and deal pipeline stages.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Overview of CRM modules, blueprint transitions, Deluge functions, and reminder schedules.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Inbound enquiry capture, auto-routing, follow-up escalation, and conversion to an active deal.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Lists web-to-lead forms, owner mapping, email templates, SLA alerts, and manager dashboards.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Enquiries sit in shared inboxes and scattered spreadsheets, leading to slow first responses, missed follow-ups, and unclear pipeline forecasting.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I streamline pipeline stages to match how your team genuinely sells, then automate ownership and timed follow-up nudges so nothing waits on memory.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Zoho CRM pipeline with custom Blueprint rules and Deluge functions that capture enquiries, assign owners automatically, schedule reminders, and track deal movement.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Every lead gets assigned immediately, follow-ups run consistently, and leadership sees accurate deal status in real time.',
      },
    ],
    presetService: 'CRM setup',
    presetNote:
      'I would like to discuss building a lead-to-deal pipeline in Zoho CRM.',
  },
  {
    id: 'spreadsheet-to-app',
    title: 'Spreadsheet-to-app migration',
    tags: ['Creator', 'Migration'],
    summary:
      'Shared Excel files become forms with validation, roles and live dashboards. Replaces files that break when two people edit them.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Reviews existing spreadsheets, data cleanup rules, user roles, and essential daily views.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Translates flat tabs into clean relational Zoho Creator forms, lookups, and report filters.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Source cleanup, trial import, validation checks, live cutover, and team onboarding.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers field validation, audit history, row-level permissions, dashboards, and archive backup.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Shared Excel files break when edited simultaneously, lack strict field validation, and expose sensitive columns to everyone on the team.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I normalize columns into structured tables, clean duplicate history before import, and involve key staff early so the new screens remain fast and simple.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Structured Zoho Creator app with validated entry forms, role-based access rules, Deluge automations, and live operational dashboards replacing static sheets.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Multiple staff work safely at the same time with clean, validated records, clear audit trails, and instant summary views.',
      },
    ],
    presetService: 'Migration to Zoho',
    presetNote:
      'I would like to discuss migrating our shared Excel spreadsheets into a Zoho Creator app.',
  },
  {
    id: 'purchase-stock-control',
    title: 'Purchase and stock control',
    tags: ['Inventory', 'Books'],
    summary:
      'Purchase requests go through approval and stock levels trigger reorder alerts. Replaces manual stock counts and paper approvals.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Outlines reorder thresholds, vendor approval tiers, and warehouse receiving procedures.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Data flow connecting purchase requisitions, POs, goods receipts, bills, and stock valuation.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Low-stock alert, purchase request submission, manager sign-off, and stock-in update.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Includes opening stock balances, item categories, approval limits, alerts, and vendor records.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Manual stock counts and paper purchase approvals result in surprise stockouts, excess buying, and slow reconciliation with vendor bills.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I align warehouse workflows, approval thresholds, and reorder points with finance before automating requisition-to-bill transitions.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Zoho Inventory and Zoho Books configured with structured reorder alerts, multi-step purchase approvals, goods-received tracking, and synced vendor bills.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Low stock triggers timely purchasing automatically, approvals happen digitally with full history, and inventory balances stay trustworthy.',
      },
    ],
    presetService: 'Books and Inventory',
    presetNote:
      'I would like to discuss setting up purchase approvals and stock control in Zoho Inventory and Books.',
  },
  {
    id: 'customer-partner-portal',
    title: 'Customer and partner portal',
    tags: ['Creator portals'],
    summary:
      'Customers submit requests and track status themselves, with your team notified automatically. Replaces status questions over phone and chat.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Defines portal user journeys, self-service request types, and internal notification rules.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Authentication, record-level visibility, status syncing, and file attachment architecture.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Portal submission, team alert, internal processing update, and automated client notification.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers login roles, mobile layout, status stages, document downloads, and launch guide.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Staff spend significant time answering repetitive "what is the status?" calls and messages across WhatsApp, phone, and email.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I design a clean, minimal self-service portal showing each customer or partner only their own records, paired with clear status milestones.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Zoho Creator customer/partner portal with secure login, isolated record permissions, request forms, document sharing, and automated Deluge alerts.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Clients get instant 24/7 visibility into their requests while your internal team cuts down back-and-forth status interruptions.',
      },
    ],
    presetService: 'Creator app',
    presetNote:
      'I would like to discuss building a customer or partner portal in Zoho Creator.',
  },
  {
    id: 'workflow-ai-agent',
    title: 'Workflow AI agent',
    tags: ['AI agents', 'Approvals'],
    summary:
      'An agent sorts requests, drafts replies, chases payments and asks a person before sensitive steps. Replaces repetitive inbox and follow-up work.',
    documents: [
      {
        title: 'Solution Brief',
        preview:
          'Lists delegated routine tasks, escalation criteria, and human-in-the-loop approval rules.',
      },
      {
        title: 'Architecture Note',
        preview:
          'Safe integration pattern connecting workflow triggers, decision logic, and Zoho records.',
      },
      {
        title: 'Sample Workflow',
        preview:
          'Incoming message triage, draft reply preparation, payment reminder cadence, and sign-off handoff.',
      },
      {
        title: 'Scope Checklist',
        preview:
          'Covers rule guardrails, exception alerts, audit logs, permission limits, and review cadence.',
      },
    ],
    steps: [
      {
        stepNumber: '01',
        label: 'Requirement / Business Concern',
        detail:
          'Routine inbox sorting, reply drafting, and payment follow-ups pull skilled team members away from higher-value customer and operational work.',
      },
      {
        stepNumber: '02',
        label: 'Approach From My End',
        detail:
          'I define explicit automation guardrails so the agent handles predictable follow-through while routing sensitive decisions and edge cases to a person.',
      },
      {
        stepNumber: '03',
        label: 'Solution Built Using Zoho Products & Own Logics',
        detail:
          'Zoho-connected AI workflow agent orchestrated via Deluge, APIs, and approval checkpoints across CRM, Books, and Creator with scheduled digest summaries.',
      },
      {
        stepNumber: '04',
        label: 'How This Solved the Problem & Efficiency Gain',
        detail:
          'Repetitive sorting and follow-ups run consistently in the background, keeping response times sharp while your team retains final control.',
      },
    ],
    presetService: 'AI agent',
    presetNote:
      'I would like to discuss building a workflow AI agent connected to our Zoho apps.',
  },
];

export const SOLUTION_BLUEPRINTS_BY_TITLE: Record<string, ServiceBlueprint> =
  Object.fromEntries(SOLUTION_BLUEPRINTS.map((item) => [item.title, item]));

