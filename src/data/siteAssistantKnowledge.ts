import {
  ABOUT_FACTS,
  AI_AGENT_CHECKS,
  BENEFITS,
  EXPERIENCE,
  FAQS,
  INDUSTRIES,
  PACKAGES,
  PROCESS_STEPS,
  SERVICES,
  SOLUTIONS,
  TOOLKIT_GROUPS,
} from './siteContent';

export interface AssistantJumpLink {
  label: string;
  href: string;
  sectionId: string;
}

export interface AssistantOptionChip {
  label: string;
  sectionId: string;
  element?: HTMLElement | null;
  presetService: string;
  summary?: string;
}

export interface AssistantReply {
  text: string;
  jump?: AssistantJumpLink;
  options?: AssistantOptionChip[];
  isTour?: boolean;
  presetService: string;
  showProminentCta?: boolean;
}

export interface DomIndexedItem {
  title: string;
  summary: string;
  sectionId: string;
  element: HTMLElement | null;
  presetService: string;
}

export interface DomSiteSection {
  id: string;
  heading: string;
  items: DomIndexedItem[];
}

export interface DomSiteIndex {
  sections: Record<string, DomSiteSection>;
  faqs: Array<{q: string; a: string; element: HTMLElement | null}>;
  builtFromDom: boolean;
}

export const STARTER_CHIPS = [
  'What services do you provide?',
  'See Solutions',
  'Tour this page',
  'Request a quotation',
] as const;

export const TOUR_STOPS = [
  {
    step: '1. Services',
    sectionId: 'services',
    href: '#services',
    presetService: 'Creator app',
    note: 'Custom Creator apps, CRM automation, Books & Inventory, Zoho One rollout, migrations, integrations and AI agents.',
  },
  {
    step: '2. Solutions',
    sectionId: 'solutions',
    href: '#solutions',
    presetService: 'Books and Inventory',
    note: 'Typical systems businesses ask for most — click any card’s document icon to inspect its blueprint.',
  },
  {
    step: '3. Process',
    sectionId: 'process',
    href: '#process',
    presetService: 'Not sure yet',
    note: 'Six clear steps from Discover and Plan through Build, Migrate, Test, and Launch and support.',
  },
  {
    step: '4. Contact',
    sectionId: 'contact',
    href: '#contact',
    presetService: 'Not sure yet',
    note: 'Send a project brief for a written scope, or reach Mubarak directly via WhatsApp or Gmail.',
  },
] as const;

export const HONEST_SCOPE_FALLBACK =
  'That depends on your exact workflow—Mubarak can give you a clear written scope after a quick look.';

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'can',
  'do',
  'does',
  'for',
  'how',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'our',
  'provide',
  'show',
  'the',
  'to',
  'we',
  'what',
  'which',
  'will',
  'with',
  'work',
  'you',
  'your',
]);

const SCOPE_OR_PRICING_PATTERN =
  /\b(price|pricing|cost|quote|quotation|budget|rate|rates|fee|fees|charge|charges|how much|timeline|how long|duration|deadline|estimate|turnaround|delivery time|guarantee|contract|custom scope|scope|discount|hourly|retainer|usd|sar|aed|inr)\b/i;

const TOUR_PATTERN = /\b(tour|walkthrough|guide me|show me around|take a tour)\b/i;

const TRACKED_SECTION_IDS = [
  'about',
  'services',
  'why',
  'process',
  'solutions',
  'industries',
  'technologies',
  'experience',
  'packages',
  'faq',
  'contact',
] as const;

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value: string): string[] {
  return normalizeText(value)
    .split(' ')
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function cleanText(raw: string | null | undefined): string {
  return (raw ?? '').replace(/\s+/g, ' ').trim();
}

export function inferServiceOption(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('ai agent') || lower.includes('workflow ai')) return 'AI agent';
  if (
    lower.includes('migrat') ||
    lower.includes('excel') ||
    lower.includes('spreadsheet') ||
    lower.includes('local-to-cloud')
  ) {
    return 'Migration to Zoho';
  }
  if (
    lower.includes('books') ||
    lower.includes('inventory') ||
    lower.includes('invoice') ||
    lower.includes('purchase') ||
    lower.includes('stock')
  ) {
    return 'Books and Inventory';
  }
  if (lower.includes('crm') || lower.includes('lead') || lower.includes('sales')) {
    return 'CRM setup';
  }
  if (lower.includes('zoho one') || lower.includes('rollout')) {
    return 'Zoho One rollout';
  }
  if (
    lower.includes('integrat') ||
    lower.includes('api') ||
    lower.includes('webhook') ||
    lower.includes('connect')
  ) {
    return 'Integration';
  }
  if (lower.includes('creator') || lower.includes('portal') || lower.includes('app')) {
    return 'Creator app';
  }
  return 'Not sure yet';
}

function buildStaticFallbackIndex(): DomSiteIndex {
  return {
    builtFromDom: false,
    sections: {
      about: {
        id: 'about',
        heading: 'A Zoho developer who starts with your process',
        items: ABOUT_FACTS.map((f) => ({
          title: f.title,
          summary: f.description,
          sectionId: 'about',
          element: null,
          presetService: 'Not sure yet',
        })),
      },
      services: {
        id: 'services',
        heading: 'What I build for your team',
        items: [
          {
            title: 'AI agents',
            summary: AI_AGENT_CHECKS.slice(0, 2).join('; '),
            sectionId: 'services',
            element: null,
            presetService: 'AI agent',
          },
          ...SERVICES.map((s) => ({
            title: s.title,
            summary: `${s.lead}${s.kw1}${s.mid}${s.kw2}${s.end}`,
            sectionId: 'services',
            element: null,
            presetService: inferServiceOption(s.title),
          })),
        ],
      },
      solutions: {
        id: 'solutions',
        heading: 'Typical systems I build',
        items: SOLUTIONS.map((s) => ({
          title: s.title,
          summary: s.description,
          sectionId: 'solutions',
          element: null,
          presetService: inferServiceOption(s.title),
        })),
      },
      industries: {
        id: 'industries',
        heading: 'Solutions for your kind of business',
        items: INDUSTRIES.map((i) => ({
          title: i.title,
          summary: i.description,
          sectionId: 'industries',
          element: null,
          presetService: 'Not sure yet',
        })),
      },
      why: {
        id: 'why',
        heading: 'What you get beyond the code',
        items: BENEFITS.map((b) => ({
          title: b.title,
          summary: b.description,
          sectionId: 'why',
          element: null,
          presetService: 'Not sure yet',
        })),
      },
      process: {
        id: 'process',
        heading: 'How a project runs',
        items: PROCESS_STEPS.map((p) => ({
          title: p.title,
          summary: p.description,
          sectionId: 'process',
          element: null,
          presetService: 'Not sure yet',
        })),
      },
      technologies: {
        id: 'technologies',
        heading: 'What I work with',
        items: TOOLKIT_GROUPS.map((g) => ({
          title: g.title,
          summary: g.items.join(', '),
          sectionId: 'technologies',
          element: null,
          presetService: inferServiceOption(g.items.join(' ')),
        })),
      },
      experience: {
        id: 'experience',
        heading: 'Where I have worked',
        items: EXPERIENCE.map((e) => ({
          title: e.company,
          summary: e.role,
          sectionId: 'experience',
          element: null,
          presetService: 'Not sure yet',
        })),
      },
      packages: {
        id: 'packages',
        heading: 'Three ways to start',
        items: PACKAGES.map((p) => ({
          title: p.title,
          summary: p.description,
          sectionId: 'packages',
          element: null,
          presetService: p.presetService,
        })),
      },
    },
    faqs: FAQS.map((f) => ({q: f.q, a: f.a, element: null})),
  };
}

/**
 * Builds a lightweight local index directly from rendered DOM sections and cards,
 * falling back cleanly to siteContent.ts when home sections are not mounted.
 */
export function buildDomSiteIndex(): DomSiteIndex {
  if (typeof document === 'undefined') return buildStaticFallbackIndex();

  const sections: Record<string, DomSiteSection> = {};
  let foundAnySection = false;

  for (const id of TRACKED_SECTION_IDS) {
    const sectionEl = document.getElementById(id);
    if (!sectionEl) continue;
    foundAnySection = true;

    const heading = cleanText(sectionEl.querySelector('h2')?.textContent) || id;
    const items: DomIndexedItem[] = [];

    if (id === 'experience') {
      const triggers = Array.from(
        sectionEl.querySelectorAll<HTMLElement>('button[aria-controls^="exp-panel-"]'),
      );
      triggers.forEach((btn) => {
        const spans = btn.querySelectorAll('span span');
        const title = cleanText(spans[0]?.textContent) || cleanText(btn.textContent);
        const summary = cleanText(spans[1]?.textContent);
        if (title) {
          items.push({
            title,
            summary,
            sectionId: id,
            element: btn.closest('div') ?? btn,
            presetService: 'Not sure yet',
          });
        }
      });
    } else if (id === 'technologies') {
      const groups = Array.from(
        sectionEl.querySelectorAll<HTMLElement>('.toolkit-group'),
      );
      groups.forEach((group) => {
        const title = cleanText(group.querySelector('h3')?.textContent);
        const summary = cleanText(group.querySelector('p')?.textContent);
        if (title) {
          items.push({
            title,
            summary,
            sectionId: id,
            element: group,
            presetService: inferServiceOption(summary),
          });
        }
      });
    } else {
      const cardNodes = Array.from(
        sectionEl.querySelectorAll<HTMLElement>('article, ol > li, ul > li'),
      ).filter((el) => Boolean(el.querySelector('h3')));

      cardNodes.forEach((card) => {
        const rawTitle = cleanText(card.querySelector('h3')?.textContent);
        if (!rawTitle) return;
        const label =
          id === 'services' && rawTitle.toLowerCase().includes('ai agent')
            ? 'AI agents'
            : rawTitle;
        const paragraphs = Array.from(card.querySelectorAll('p'))
          .map((p) => cleanText(p.textContent))
          .filter((txt) => txt.length > 20);
        items.push({
          title: label,
          summary: paragraphs[0] ?? '',
          sectionId: id,
          element: card,
          presetService: inferServiceOption(`${label} ${paragraphs[0] ?? ''}`),
        });
      });
    }

    sections[id] = {id, heading, items};
  }

  const faqs: Array<{q: string; a: string; element: HTMLElement | null}> = [];
  const faqSection = document.getElementById('faq');
  if (faqSection) {
    const triggers = Array.from(
      faqSection.querySelectorAll<HTMLElement>('button[aria-controls^="faq-panel-"]'),
    );
    triggers.forEach((btn) => {
      const q = cleanText(btn.textContent);
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const a = cleanText(panel?.querySelector('p')?.textContent);
      if (q && a) {
        faqs.push({q, a, element: btn.parentElement ?? btn});
      }
    });
  }

  if (!foundAnySection) {
    return buildStaticFallbackIndex();
  }

  return {
    sections,
    faqs: faqs.length > 0 ? faqs : FAQS.map((f) => ({q: f.q, a: f.a, element: null})),
    builtFromDom: true,
  };
}

function toOptionChips(items: DomIndexedItem[], limit = 7): AssistantOptionChip[] {
  return items.slice(0, limit).map((item) => ({
    label: item.title,
    sectionId: item.sectionId,
    element: item.element,
    presetService: item.presetService,
    summary: item.summary,
  }));
}

export function getAssistantReply(
  rawQuery: string,
  index: DomSiteIndex,
): AssistantReply {
  const query = rawQuery.trim().slice(0, 240);
  const normalized = normalizeText(query);

  if (!normalized) {
    return {
      text: 'Pick a quick topic below, take a 1-click tour, or ask about services, solutions, toolkit, or FAQs.',
      presetService: 'Not sure yet',
    };
  }

  // 1-click guided tour
  if (TOUR_PATTERN.test(query)) {
    return {
      text: 'Here’s a quick 4-stop tour of the page. Tap any stop or use Next stop to glide through.',
      isTour: true,
      presetService: 'Not sure yet',
    };
  }

  // Honest fallback for pricing, custom scope, guarantees, or timelines
  if (SCOPE_OR_PRICING_PATTERN.test(query)) {
    return {
      text: HONEST_SCOPE_FALLBACK,
      presetService: inferServiceOption(query),
      showProminentCta: true,
    };
  }

  const queryTokens = tokenize(query);
  const sec = index.sections;

  // Specific card match first (e.g. "Order-to-invoice setup", "Migrate from Excel", "AI agents")
  const allCards: DomIndexedItem[] = [
    ...(sec.services?.items ?? []),
    ...(sec.solutions?.items ?? []),
    ...(sec.industries?.items ?? []),
    ...(sec.why?.items ?? []),
    ...(sec.process?.items ?? []),
    ...(sec.about?.items ?? []),
  ];

  // Broad section triggers returning interactive option chips from live DOM
  const asksAllServices =
    /\b(service|services|what do you build|what do you offer|offerings|capabilities)\b/i.test(
      query,
    );
  const asksAllSolutions =
    /\b(solution|solutions|typical systems|examples|use cases)\b/i.test(query);
  const asksIndustries = /\b(industry|industries|sector|sectors|business type)\b/i.test(
    query,
  );
  const asksWhy = /\b(why work|why hire|beyond the code|benefits|advantages)\b/i.test(
    query,
  );
  const asksProcess = /\b(process|steps|how do you work|how a project runs|workflow)\b/i.test(
    query,
  );
  const asksToolkit = /\b(toolkit|tech|stack|tools|languages|deluge|api|apis|webhook)\b/i.test(
    query,
  );
  const asksExperience = /\b(experience|worked|companies|background|career|resume)\b/i.test(
    query,
  );
  const asksPackages = /\b(package|packages|options|ways to start|engage|support)\b/i.test(
    query,
  );
  const asksAbout = /\b(about|who is mubarak|who are you|certified)\b/i.test(query);

  if (asksAllServices && sec.services?.items.length) {
    return {
      text: 'Here are the services listed on this page. Tap any chip to jump straight to it:',
      options: toOptionChips(sec.services.items, 7),
      jump: {label: 'View Services', href: '#services', sectionId: 'services'},
      presetService: 'Creator app',
    };
  }

  if (asksAllSolutions && sec.solutions?.items.length) {
    return {
      text: 'These are the typical Zoho systems shown in the Solutions deck. Tap one to jump directly to its card:',
      options: toOptionChips(sec.solutions.items, 6),
      jump: {label: 'View Solutions', href: '#solutions', sectionId: 'solutions'},
      presetService: 'Not sure yet',
    };
  }

  if (asksIndustries && sec.industries?.items.length) {
    return {
      text: 'Industries covered on this site include the six groups below. Tap any to jump right there:',
      options: toOptionChips(sec.industries.items, 6),
      jump: {label: 'View Industries', href: '#industries', sectionId: 'industries'},
      presetService: 'Not sure yet',
    };
  }

  if (asksWhy && sec.why?.items.length) {
    return {
      text: 'What you get beyond the code — tap any point to jump to it:',
      options: toOptionChips(sec.why.items, 6),
      jump: {label: 'View Why work with me', href: '#why', sectionId: 'why'},
      presetService: 'Not sure yet',
    };
  }

  if (asksProcess && sec.process?.items.length) {
    return {
      text: 'Every project runs through these 6 steps. Tap any step to jump to it:',
      options: toOptionChips(sec.process.items, 6),
      jump: {label: 'View Process', href: '#process', sectionId: 'process'},
      presetService: 'Not sure yet',
    };
  }

  if (asksToolkit && sec.technologies?.items.length) {
    return {
      text: `Core stack grouped on this page (${TOOLKIT_GROUPS.map((g) => g.title).join(', ')}). Tap a group to view it:`,
      options: toOptionChips(sec.technologies.items, 4),
      jump: {label: 'View Toolkit', href: '#technologies', sectionId: 'technologies'},
      presetService: inferServiceOption(query),
    };
  }

  if (asksExperience && sec.experience?.items.length) {
    return {
      text: 'Previous and current roles listed on the page:',
      options: toOptionChips(sec.experience.items, 4),
      jump: {label: 'View Experience', href: '#experience', sectionId: 'experience'},
      presetService: 'Not sure yet',
    };
  }

  if (asksPackages && sec.packages?.items.length) {
    return {
      text: 'Three ways to start listed on this site:',
      options: toOptionChips(sec.packages.items, 3),
      jump: {label: 'View Options', href: '#packages', sectionId: 'packages'},
      presetService: 'Not sure yet',
    };
  }

  if (asksAbout && sec.about?.items.length) {
    return {
      text: 'Mubarak Basha is a certified Zoho Developer who starts with your process and works directly with you from discovery to handover.',
      options: toOptionChips(sec.about.items, 3),
      jump: {label: 'View About', href: '#about', sectionId: 'about'},
      presetService: 'Not sure yet',
    };
  }

  // Targeted card match across rendered DOM items
  let bestCard: DomIndexedItem | null = null;
  let bestCardScore = 0;

  for (const card of allCards) {
    const titleNorm = normalizeText(card.title);
    const bodyTokens = new Set([
      ...tokenize(card.title),
      ...tokenize(card.summary),
    ]);
    let score = 0;
    if (titleNorm && normalized.includes(titleNorm)) score += 8;
    for (const token of queryTokens) {
      if (titleNorm.includes(token)) score += 3;
      else if (bodyTokens.has(token)) score += 1.5;
    }
    if (score > bestCardScore) {
      bestCardScore = score;
      bestCard = card;
    }
  }

  // Exact FAQ match from live rendered FAQ DOM
  let bestFaq: {q: string; a: string; element: HTMLElement | null} | null = null;
  let bestFaqScore = 0;

  for (const faq of index.faqs) {
    const faqTokens = new Set([...tokenize(faq.q), ...tokenize(faq.a)]);
    let score = 0;
    for (const token of queryTokens) {
      if (faqTokens.has(token)) score += 2;
    }
    if (normalized.length >= 8 && normalizeText(faq.q).includes(normalized)) {
      score += 8;
    }
    if (score > bestFaqScore) {
      bestFaqScore = score;
      bestFaq = faq;
    }
  }

  if (bestCard && bestCardScore >= 3 && bestCardScore >= bestFaqScore) {
    const sectionItems = sec[bestCard.sectionId]?.items ?? [];
    const related = sectionItems
      .filter((item) => item.title !== bestCard!.title)
      .slice(0, 3);
    const sectionLabel =
      bestCard.sectionId === 'technologies'
        ? 'Toolkit'
        : bestCard.sectionId.charAt(0).toUpperCase() + bestCard.sectionId.slice(1);
    return {
      text: bestCard.summary
        ? `${bestCard.title}: ${bestCard.summary}`
        : `${bestCard.title} is covered in the ${sectionLabel} section.`,
      jump: {
        label: `View ${sectionLabel}`,
        href: `#${bestCard.sectionId}`,
        sectionId: bestCard.sectionId,
      },
      options: related.length > 0 ? toOptionChips(related, 3) : undefined,
      presetService: bestCard.presetService,
    };
  }

  if (bestFaq && bestFaqScore >= 4) {
    return {
      text: bestFaq.a,
      jump: {label: 'Read FAQ', href: '#faq', sectionId: 'faq'},
      presetService: inferServiceOption(`${bestFaq.q} ${bestFaq.a}`),
    };
  }

  // Honest fallback for anything not explicitly covered on the page
  return {
    text: HONEST_SCOPE_FALLBACK,
    presetService: inferServiceOption(query),
    showProminentCta: true,
  };
}
