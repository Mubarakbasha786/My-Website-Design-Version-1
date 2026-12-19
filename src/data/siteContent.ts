export const CONTACT_INFO = {
  brandName: 'Synqora',
  name: 'Mubarak Basha',
  role: 'Certified Zoho Developer',
  email: 'muba884@gmail.com',
  whatsappDigits: '918220577908',
  phoneDisplay: '+91 82205 77908',
  phoneHref: 'tel:+918220577908',
  linkedinUrl: 'https://www.linkedin.com/in/mubarak-basha-383729225/',
  linkedinLabel: 'linkedin.com/in/mubarak-basha-383729225',
} as const;

export const NAV_LINKS = [
  {label: 'Services', href: '#services'},
  {label: 'Process', href: '#process'},
  {label: 'Solutions', href: '#solutions'},
  {label: 'Experience', href: '#experience'},
  {label: 'FAQ', href: '#faq'},
] as const;

export interface DelugeToken {
  type: 'plain' | 'com' | 'key' | 'str';
  text: string;
}

export interface DelugeSnippet {
  id: string;
  filename: string;
  label: string;
  ariaLabel: string;
  plainCode: string;
  lines: DelugeToken[][];
}

export const DELUGE_SNIPPETS: DelugeSnippet[] = [
  {
    id: 'order_approved',
    filename: 'order_approved.dg',
    label: 'Deluge',
    ariaLabel:
      'Example Deluge script that creates a CRM deal when an order is approved',
    plainCode: `// Approved order, new CRM deal
if(input.Status == "Approved")
{
    deal = Map();
    deal.put("Amount", input.Total);
    zoho.crm.createRecord(
        "Deals", deal);
}`,
    lines: [
      [{type: 'com', text: '// Approved order, new CRM deal'}],
      [
        {type: 'key', text: 'if'},
        {type: 'plain', text: '(input.Status == '},
        {type: 'str', text: '"Approved"'},
        {type: 'plain', text: ')'},
      ],
      [{type: 'plain', text: '{'}],
      [{type: 'plain', text: '    deal = Map();'}],
      [
        {type: 'plain', text: '    deal.put('},
        {type: 'str', text: '"Amount"'},
        {type: 'plain', text: ', input.Total);'},
      ],
      [{type: 'plain', text: '    zoho.crm.createRecord('}],
      [
        {type: 'plain', text: '        '},
        {type: 'str', text: '"Deals"'},
        {type: 'plain', text: ', deal);'},
      ],
      [{type: 'plain', text: '}'}],
    ],
  },
  {
    id: 'invoice_reminder',
    filename: 'invoice_reminder.dg',
    label: 'Deluge',
    ariaLabel:
      'Example Deluge script that fetches overdue invoices and sends a reminder',
    plainCode: `// Remind overdue invoices on schedule
for each inv in overdueList
{
    if(inv.Balance > 0)
    {
        sendmail [
            to: inv.Customer_Email
            subject: "Invoice " + inv.Number
        ];
    }
}`,
    lines: [
      [{type: 'com', text: '// Remind overdue invoices on schedule'}],
      [
        {type: 'key', text: 'for each'},
        {type: 'plain', text: ' inv '},
        {type: 'key', text: 'in'},
        {type: 'plain', text: ' overdueList'},
      ],
      [{type: 'plain', text: '{'}],
      [
        {type: 'plain', text: '    '},
        {type: 'key', text: 'if'},
        {type: 'plain', text: '(inv.Balance > 0)'},
      ],
      [{type: 'plain', text: '    {'}],
      [{type: 'plain', text: '        sendmail ['}],
      [{type: 'plain', text: '            to: inv.Customer_Email'}],
      [
        {type: 'plain', text: '            subject: '},
        {type: 'str', text: '"Invoice "'},
        {type: 'plain', text: ' + inv.Number'},
      ],
      [{type: 'plain', text: '        ];'}],
      [{type: 'plain', text: '    }'}],
      [{type: 'plain', text: '}'}],
    ],
  },
  {
    id: 'lead_routing',
    filename: 'lead_routing.dg',
    label: 'Deluge',
    ariaLabel:
      'Example Deluge script that assigns an incoming lead to the right team owner',
    plainCode: `// Route new lead by service type
owner = salesMap.get(input.Service);
if(owner != null)
{
    upd = Map();
    upd.put("Owner", owner);
    zoho.crm.updateRecord(
        "Leads", input.ID, upd);
}`,
    lines: [
      [{type: 'com', text: '// Route new lead by service type'}],
      [{type: 'plain', text: 'owner = salesMap.get(input.Service);'}],
      [
        {type: 'key', text: 'if'},
        {type: 'plain', text: '(owner != '},
        {type: 'key', text: 'null'},
        {type: 'plain', text: ')'},
      ],
      [{type: 'plain', text: '{'}],
      [{type: 'plain', text: '    upd = Map();'}],
      [
        {type: 'plain', text: '    upd.put('},
        {type: 'str', text: '"Owner"'},
        {type: 'plain', text: ', owner);'},
      ],
      [{type: 'plain', text: '    zoho.crm.updateRecord('}],
      [
        {type: 'plain', text: '        '},
        {type: 'str', text: '"Leads"'},
        {type: 'plain', text: ', input.ID, upd);'},
      ],
      [{type: 'plain', text: '}'}],
    ],
  },
];

export const ABOUT_FACTS = [
  {
    icon: 'user' as const,
    title: 'One point of contact',
    description:
      'No hand-offs. The developer you talk to is the developer who builds.',
  },
  {
    icon: 'route' as const,
    title: 'Built around your workflow',
    description:
      'Apps are shaped to how your team works, not the other way round.',
  },
  {
    icon: 'layers' as const,
    title: 'One set of records',
    description:
      'Connected Zoho apps mean sales, stock and finance read from the same data.',
  },
];

export const AI_AGENT_CHECKS = [
  'Sorts new leads and requests and sends them to the right owner',
  'Sends invoice and payment reminders on schedule',
  'Keeps CRM, Books and Inventory records up to date',
  'Writes daily and weekly summaries from your data',
  'Hands approvals and exceptions to a person',
];

export const SERVICES = [
  {
    title: 'Custom Creator apps',
    lead: 'Forms, ',
    kw1: 'approval flows',
    mid: ', customer ',
    kw2: 'portals',
    end: ' and dashboards built around how your company actually works.',
    meta: ['Zoho Creator', 'Portals', 'Approvals'],
  },
  {
    title: 'CRM and sales automation',
    lead: '',
    kw1: 'Lead routing',
    mid: ', deal stages and follow-up rules written in ',
    kw2: 'Deluge',
    end: ' so nothing waits on a person.',
    meta: ['Zoho CRM', 'Deluge', 'Workflows'],
  },
  {
    title: 'Books and Inventory',
    lead: '',
    kw1: 'Invoicing',
    mid: ', ',
    kw2: 'purchasing',
    end: ' and stock set up to match your chart of accounts and warehouse flow.',
    meta: ['Zoho Books', 'Zoho Inventory', 'Invoicing'],
  },
  {
    title: 'Zoho One rollout',
    lead: 'Choosing, configuring and connecting the right apps so every team works from ',
    kw1: 'one set of records',
    mid: '',
    kw2: '',
    end: '.',
    meta: ['Zoho One', 'App setup', 'Team training'],
  },
  {
    title: 'Local-to-cloud migration',
    lead: 'Moving data and daily routines from ',
    kw1: 'desktop software',
    mid: ', spreadsheets and paper to Zoho, with your team trained to use it',
    kw2: '',
    end: '.',
    meta: ['Data migration', 'Manual to cloud'],
  },
  {
    title: 'Third-party integrations',
    lead: '',
    kw1: 'API',
    mid: ' and ',
    kw2: 'webhook',
    end: ' connections between Zoho and the other tools your business already depends on.',
    meta: ['REST APIs', 'Webhooks', 'Custom connectors'],
  },
];

export const BENEFITS = [
  {
    title: 'A system people actually use',
    description:
      'Screens and flows are kept simple, so your team adopts the system instead of going back to spreadsheets.',
  },
  {
    title: 'Less manual work',
    description:
      'Repeated tasks such as data entry, reminders and approvals run automatically, freeing your team for work that needs people.',
  },
  {
    title: 'Clear scope in writing',
    description:
      'You get a written scope, timeline and quotation before work begins, in plain language.',
  },
  {
    title: 'Early, working results',
    description:
      'Pieces reach you while the project is still in progress, so changes are cheap and surprises are rare.',
  },
  {
    title: 'Access you control',
    description:
      'Roles, permissions and approval rules are set up inside your own Zoho account, and you decide who can see what.',
  },
  {
    title: 'Support after launch',
    description:
      'Training, fixes and changes continue once real users are on the system.',
  },
];

export const PROCESS_STEPS = [
  {
    no: 'Step 01',
    title: 'Discover',
    description:
      'We walk through how work moves today and where it gets stuck.',
  },
  {
    no: 'Step 02',
    title: 'Plan',
    description:
      'I draw the data model, pick the Zoho apps that fit and send a scope, timeline and quotation.',
  },
  {
    no: 'Step 03',
    title: 'Build',
    description:
      'Working pieces reach you early, so you can react before it is finished.',
  },
  {
    no: 'Step 04',
    title: 'Migrate',
    description:
      'Existing records move over and get checked against your originals.',
  },
  {
    no: 'Step 05',
    title: 'Test',
    description:
      'Workflows, permissions and edge cases are tested with your team before go-live.',
  },
  {
    no: 'Step 06',
    title: 'Launch and support',
    description:
      'Training, handover and ongoing fixes once real users are on the system.',
  },
];

export const SOLUTIONS = [
  {
    title: 'Order-to-invoice automation',
    description:
      'Approved orders create invoices and update stock without retyping.',
    replaces: 'copying orders between sheets and accounting.',
    meta: ['Creator', 'Books', 'Inventory'],
  },
  {
    title: 'Lead-to-deal pipeline',
    description:
      'New enquiries are routed, followed up on time and tracked through every deal stage.',
    replaces: 'lead lists in email and spreadsheets.',
    meta: ['CRM', 'Deluge'],
  },
  {
    title: 'Spreadsheet-to-app migration',
    description:
      'Shared Excel files become forms with validation, roles and live dashboards.',
    replaces: 'files that break when two people edit them.',
    meta: ['Creator', 'Migration'],
  },
  {
    title: 'Purchase and stock control',
    description:
      'Purchase requests go through approval and stock levels trigger reorder alerts.',
    replaces: 'manual stock counts and paper approvals.',
    meta: ['Inventory', 'Books'],
  },
  {
    title: 'Customer and partner portal',
    description:
      'Customers submit requests and track status themselves, with your team notified automatically.',
    replaces: 'status questions over phone and chat.',
    meta: ['Creator portals'],
  },
  {
    title: 'Workflow AI agent',
    description:
      'An agent sorts requests, drafts replies, chases payments and asks a person before sensitive steps.',
    replaces: 'repetitive inbox and follow-up work.',
    meta: ['AI agents', 'Approvals'],
  },
];

export const INDUSTRIES = [
  {
    title: 'Trading and distribution',
    description: 'Orders, purchasing, stock and invoicing that stay in step.',
  },
  {
    title: 'Retail and e-commerce',
    description: 'Inventory, sales channels and customer records in one place.',
  },
  {
    title: 'Contracting and projects',
    description:
      'Quotes, approvals, site requests and project costs tracked together.',
  },
  {
    title: 'Professional services',
    description: 'Leads, proposals, timesheets and billing without double entry.',
  },
  {
    title: 'Manufacturing and workshops',
    description: 'Job tracking, material requests and delivery follow-up.',
  },
  {
    title: 'Education and training',
    description: 'Enquiries, enrolments, schedules and fee tracking organised.',
  },
];

export const TOOLKIT_GROUPS = [
  {
    title: 'Build',
    items: ['Zoho Creator', 'Deluge', 'Workflow automation'],
  },
  {
    title: 'Business apps',
    items: ['Zoho CRM', 'Zoho Books', 'Zoho Inventory', 'Zoho One'],
  },
  {
    title: 'Connect',
    items: ['REST APIs', 'Webhooks', 'Custom connectors'],
  },
  {
    title: 'Automate',
    items: ['AI agents', 'Approval rules', 'Data migration'],
  },
];

export const EXPERIENCE = [
  {
    company: 'Marasah Company L.L.C.',
    role: 'Zoho ERP Developer',
    when: 'Current role',
    description:
      'Building and maintaining the company ERP on Zoho: custom Creator apps, Deluge automation, and connections between CRM, Books and Inventory so every team works from one set of records.',
    focus: 'Zoho Creator · Deluge · Books · Inventory · CRM',
  },
  {
    company: 'Hallek Technology',
    role: 'Senior Zoho Developer',
    description:
      'Delivered Zoho solutions from requirements to handover: custom apps, CRM and finance setups, and integrations with third-party tools.',
    focus: 'Zoho One · Creator · CRM · Integrations',
  },
  {
    company: 'AgaramSoft Technologies',
    role: 'Zoho Developer',
    description:
      'Built Zoho Creator and CRM solutions and helped businesses move from local and manual systems to cloud-based Zoho applications.',
    focus: 'Zoho Creator · Zoho CRM · Data migration',
  },
];

export const PACKAGES = [
  {
    num: 'Option 01',
    title: 'Consultation',
    description: 'A focused conversation about your process and goals.',
    bullets: [
      'Review of your current workflow',
      'Advice on which Zoho apps fit',
      'A clear recommendation',
    ],
    ctaLabel: 'Book a consultation',
    primary: false,
    presetService: 'Not sure yet',
    presetNote: 'I would like to book a consultation to review our current workflow.',
  },
  {
    num: 'Option 02',
    title: 'Fixed-scope project',
    description: 'A defined system, built and handed over.',
    bullets: [
      'Written scope and timeline',
      'Build, migration and testing',
      'Training and handover',
    ],
    ctaLabel: 'Request a quotation',
    primary: true,
    presetService: 'Creator app',
    presetNote: 'I would like to request a quotation for a fixed-scope Zoho project.',
  },
  {
    num: 'Option 03',
    title: 'Ongoing support',
    description: 'Changes and fixes as your business grows.',
    bullets: [
      'New workflows and reports',
      'Fixes and improvements',
      'Help for new team members',
    ],
    ctaLabel: 'Ask about support',
    primary: false,
    presetService: 'Not sure yet',
    presetNote: 'I am interested in ongoing Zoho support and improvements.',
  },
];

export const FAQS = [
  {
    q: 'Which Zoho apps do you work with?',
    a: 'Zoho Creator and Deluge scripting are my core tools, alongside Zoho CRM, Books, Inventory and Zoho One. I also connect Zoho to other tools through REST APIs and webhooks.',
  },
  {
    q: 'Can you move our data from Excel or desktop software?',
    a: 'Yes. Moving businesses from spreadsheets, local software and paper to cloud-based Zoho apps is a large part of my work. Records are mapped, imported and checked against your originals before anyone relies on them.',
  },
  {
    q: 'How much does a project cost?',
    a: 'It depends on the scope. After a short consultation I send a written quotation that covers what will be built, the timeline and the price, so you can decide with the full picture.',
  },
  {
    q: 'How long does a project take?',
    a: 'A single automation can be quick, while a full system with migration takes longer. Your quotation includes a timeline, and you see working pieces early so there are no surprises at the end.',
  },
  {
    q: 'Will my team be trained to use the system?',
    a: 'Yes. Training and a clear handover are part of every project, so your team can use the system confidently from the first day.',
  },
  {
    q: 'What happens after launch?',
    a: 'I stay available for fixes and changes. You can book ongoing support as your business grows, or call on me only when you need something added.',
  },
  {
    q: 'Is my business data safe?',
    a: 'Your data stays in your own Zoho account. I work with the access you grant, set up roles and approval rules inside Zoho, and that access can be removed whenever you choose.',
  },
  {
    q: 'What is an AI agent, and is it safe to use in my business?',
    a: 'An AI agent is software that handles routine steps of a workflow, such as sorting requests, sending reminders or writing summaries. Each agent follows rules you approve and passes sensitive decisions to a person before anything happens.',
  },
  {
    q: 'Do you work with small businesses and larger companies?',
    a: 'Yes. A small team may need one agent or one app, while a larger business may need several connected systems. The approach is the same: understand the process first, then build the smallest system that solves it well.',
  },
];

export const SERVICE_OPTIONS = [
  'Not sure yet',
  'Creator app',
  'CRM setup',
  'Books and Inventory',
  'Zoho One rollout',
  'Migration to Zoho',
  'Integration',
  'AI agent',
];

export const START_OPTIONS = [
  'Within a month',
  'As soon as possible',
  'Just exploring',
];
