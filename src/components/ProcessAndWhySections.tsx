import {
  ArrowLeftRight,
  ArrowRight,
  Boxes,
  Cog,
  FileText,
  GraduationCap,
  Layers,
  LifeBuoy,
  Rocket,
  Search,
  Settings,
  Store,
  Zap,
} from 'lucide-react';
import {
  SOLUTION_BLUEPRINTS_BY_TITLE,
  type ServiceBlueprint,
} from '../data/services';
import {
  BENEFITS,
  INDUSTRIES,
  PROCESS_STEPS,
  SOLUTIONS,
  TOOLKIT_GROUPS,
} from '../data/siteContent';
import {
  useIndustriesSectionMotion,
  useProcessSectionMotion,
  useSolutionsHeaderMotion,
  useToolkitSectionMotion,
  useWhySectionMotion,
} from '../hooks/useScrollEffects';

interface ProcessAndWhySectionsProps {
  onJumpToContact: () => void;
  onOpenBlueprint: (blueprint: ServiceBlueprint) => void;
}

function renderProcessIcon(stepNo: string) {
  switch (stepNo) {
    case 'Step 01':
      return <Search className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />;
    case 'Step 02':
      return <Settings className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />;
    case 'Step 03':
      return <Zap className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />;
    case 'Step 04':
      return <ArrowLeftRight className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />;
    case 'Step 05':
      return (
        <svg
          className="h-[18px] w-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path className="process-check-stroke" d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return <Rocket className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />;
  }
}

function renderIndustryIcon(title: string) {
  switch (title) {
    case 'Trading and distribution':
      return <Boxes className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />;
    case 'Retail and e-commerce':
      return <Store className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />;
    case 'Contracting and projects':
      return <Layers className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />;
    case 'Professional services':
      return (
        <svg
          className="h-[18px] w-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          <rect width="20" height="14" x="2" y="6" rx="2" />
          <path d="m9.5 13 1.7 1.7 3.3-3.4" />
        </svg>
      );
    case 'Manufacturing and workshops':
      return <Cog className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />;
    default:
      return <GraduationCap className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />;
  }
}

function renderWhyIcon(title: string) {
  switch (title) {
    case 'A system people actually use':
      return (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="m16 11 2 2 4-4" />
        </svg>
      );
    case 'Less manual work':
      return <Zap className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'Clear scope in writing':
      return <FileText className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'Early, working results':
      return <Layers className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
    case 'Access you control':
      return (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <rect width="6" height="5" x="9" y="11" rx="1" />
          <path d="M10 11V9.5a2 2 0 1 1 4 0V11" />
        </svg>
      );
    default:
      return <LifeBuoy className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
  }
}

export function ProcessAndWhySections({
  onJumpToContact,
  onOpenBlueprint,
}: ProcessAndWhySectionsProps) {
  useWhySectionMotion();
  useProcessSectionMotion();
  useSolutionsHeaderMotion();
  useIndustriesSectionMotion();
  useToolkitSectionMotion();
  return (
    <>
      <section
        id="why"
        aria-labelledby="why-title"
        className="stack-section stack-section--raised z-[4] border-t border-[#E2E8F0] bg-white pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-why-reveal="header"
            className="why-reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              Why work with me
            </p>
            <h2
              id="why-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              What you get{' '}
              <span className="gradient-text-light">beyond the code</span>
            </h2>
          </div>

          <div className="why-cards-grid grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((benefit, idx) => (
              <article
                key={benefit.title}
                data-why-reveal="card"
                data-why-index={idx}
                className="why-card agency-card flex min-w-0 flex-col gap-2.5 rounded-[14px] border border-[#E2E8F0] bg-[#F4F6FB]/55 p-7"
              >
                <div className="mb-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#E2E8F0] bg-white text-[#2563EB]">
                  {renderWhyIcon(benefit.title)}
                </div>
                <h3 className="text-[1.22rem] font-medium tracking-[-0.015em] text-[#0B1221]">
                  {benefit.title}
                </h3>
                <p className="text-[0.98rem] leading-[1.65] text-[#475569]">
                  {benefit.description}
                </p>
              </article>
            ))}
          </div>

          <div
            data-why-reveal="cta"
            className="why-reveal mt-10 border-t border-[#E2E8F0] pt-6"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onJumpToContact();
              }}
              className="inline-cta-link group inline-flex items-center gap-2 rounded-[6px] text-[0.95rem] text-[#475569] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
            >
              <span>Want a clear written scope before starting?</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] transition-colors group-hover:text-[#0B1221] group-focus-visible:text-[#0B1221]">
                Let&apos;s talk through your project
                <ArrowRight
                  className="inline-cta-arrow h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section
        id="process"
        aria-labelledby="process-title"
        className="stack-section stack-section--raised dark-grid-surface z-[5] bg-[#0B1221] pt-[84px] lg:pt-[116px]"
      >
        <div
          aria-hidden="true"
          className="ambient-orb ambient-orb--violet -right-24 top-0 h-[420px] w-[420px]"
        />
        <div className="stack-inner relative mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-process-reveal="header"
            className="process-reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#60A5FA]">
              Process
            </p>
            <h2
              id="process-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-white"
            >
              How a <span className="gradient-text">project</span> runs
            </h2>
          </div>

          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS_STEPS.map((step, idx) => (
              <li
                key={step.no}
                data-process-reveal="card"
                data-process-index={idx}
                className="process-step-card step-card-dark group flex flex-col gap-3 rounded-[12px] border border-white/10 border-t-white/20 bg-white/[0.025] p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[0.78rem] font-medium text-[#60A5FA] transition-colors duration-200 group-hover:text-[#A78BFA]">
                    {step.no}
                  </span>
                  <span className="process-icon-badge grid h-9 w-9 shrink-0 place-items-center rounded-[9px] border border-white/12 bg-white/[0.06] text-[#93C5FD]">
                    {renderProcessIcon(step.no)}
                  </span>
                </div>
                <h3 className="text-[1.35rem] font-medium tracking-[-0.015em] text-white">
                  {step.title}
                </h3>
                <p className="text-[0.98rem] leading-[1.65] text-[#CBD5E1]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          <div
            data-process-reveal="cta"
            className="process-reveal mt-10 border-t border-white/10 pt-6"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onJumpToContact();
              }}
              className="inline-cta-link group inline-flex items-center gap-2 rounded-[6px] text-[0.95rem] text-[#94A3B8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
            >
              <span>Ready to map out your workflow?</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#60A5FA] transition-colors group-hover:text-white group-focus-visible:text-white">
                Start a quick conversation
                <ArrowRight
                  className="inline-cta-arrow h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section
        id="solutions"
        aria-labelledby="solutions-title"
        className="stack-section stack-section--raised z-[6] border-t border-[#E2E8F0] bg-[#F4F6FB] pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-solutions-header
            className="solutions-header-wrap mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p
              data-solutions-header-item
              className="solutions-header-item font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]"
            >
              Solutions
            </p>
            <h2
              id="solutions-title"
              data-solutions-header-item
              className="solutions-header-item text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              Typical systems I{' '}
              <span className="gradient-text-light">build</span>
            </h2>
            <p
              data-solutions-header-item
              className="solutions-header-item text-[1.1rem] text-[#475569]"
            >
              Examples of the systems businesses ask for most, and what each one
              replaces.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SOLUTIONS.map((solution, idx) => {
              const blueprint = SOLUTION_BLUEPRINTS_BY_TITLE[solution.title];
              return (
                <article
                  key={solution.title}
                  data-solution-reveal="card"
                  data-solution-index={idx}
                  className="solution-card agency-card group/card relative flex min-w-0 flex-col gap-3 rounded-[14px] border border-[#E2E8F0] bg-white p-7"
                >
                  {blueprint ? (
                    <button
                      type="button"
                      onClick={() => onOpenBlueprint(blueprint)}
                      aria-label={`View blueprint for ${blueprint.title}`}
                      title="View solution blueprint"
                      className="service-blueprint-btn absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#CBD5E1] bg-white/95 text-[#475569] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      <FileText
                        className="h-4 w-4"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                    </button>
                  ) : null}

                  <h3 className="pr-7 text-[1.22rem] font-medium tracking-[-0.015em] text-[#0B1221]">
                    {solution.title}
                  </h3>
                  <p className="text-[0.98rem] leading-[1.65] text-[#475569]">
                    {solution.description}
                  </p>
                  <p className="text-[0.9375rem] text-[#475569]">
                    <strong className="font-semibold text-[#0B1221]">
                      Replaces:
                    </strong>{' '}
                    {solution.replaces}
                  </p>
                  <p className="mt-auto pt-3 font-mono text-[0.78rem] text-[#2563EB]">
                    {solution.meta.join(' · ')}
                  </p>
                </article>
              );
            })}
          </div>

          <div
            data-solution-reveal="cta"
            className="solution-reveal mt-10 border-t border-[#E2E8F0] pt-6"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onJumpToContact();
              }}
              className="inline-cta-link group inline-flex items-center gap-2 text-[0.95rem] text-[#475569]"
            >
              <span>Replacing a spreadsheet or legacy tool?</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] transition-colors group-hover:text-[#0B1221]">
                Tell me about it
                <ArrowRight
                  className="inline-cta-arrow h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section
        id="industries"
        aria-labelledby="industries-title"
        className="stack-section stack-section--raised z-[7] border-t border-[#E2E8F0] bg-white pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-industry-reveal="header"
            className="industry-reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              Industries
            </p>
            <h2
              id="industries-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              Solutions for{' '}
              <span className="gradient-text-light">
                your kind of business
              </span>
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((industry, idx) => (
              <article
                key={industry.title}
                data-industry-reveal="card"
                data-industry-index={idx}
                className="industry-card agency-card flex min-w-0 flex-col gap-2 rounded-[14px] border border-[#E2E8F0] bg-[#F4F6FB]/55 px-6 py-6"
              >
                <div className="industry-icon-badge mb-1.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#E2E8F0] bg-white text-[#2563EB]">
                  {renderIndustryIcon(industry.title)}
                </div>
                <h3 className="text-[1.15rem] font-medium tracking-[-0.015em] text-[#0B1221]">
                  {industry.title}
                </h3>
                <p className="text-[0.98rem] leading-[1.65] text-[#475569]">
                  {industry.description}
                </p>
              </article>
            ))}
          </div>

          <div
            data-industry-reveal="cta"
            className="industry-reveal mt-10 border-t border-[#E2E8F0] pt-6"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onJumpToContact();
              }}
              className="inline-cta-link group inline-flex items-center gap-2 rounded-[6px] text-[0.95rem] text-[#475569] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
            >
              <span>Don&apos;t see your industry listed?</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] transition-colors group-hover:text-[#0B1221] group-focus-visible:text-[#0B1221]">
                Let&apos;s talk about your workflow
                <ArrowRight
                  className="inline-cta-arrow h-4 w-4"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section
        id="technologies"
        aria-labelledby="tech-title"
        className="stack-section stack-section--raised z-[8] border-t border-[#E2E8F0] bg-[#F4F6FB] pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-toolkit-reveal="header"
            className="toolkit-reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              Toolkit
            </p>
            <h2
              id="tech-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              What I work <span className="gradient-text-light">with</span>
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-2 md:gap-x-12 md:gap-y-10">
            {TOOLKIT_GROUPS.map((group, groupIdx) => (
              <div
                key={group.title}
                data-toolkit-reveal="group"
                data-toolkit-index={groupIdx}
                className="toolkit-group border-t border-[#CBD5E1] pt-5"
              >
                <h3 className="mb-3 font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#475569]">
                  {group.title}
                </h3>
                <p className="text-[1.0625rem] leading-[1.7] text-[#0B1221]">
                  {group.items.map((item, itemIdx) => (
                    <span key={item}>
                      <span
                        data-toolkit-item
                        className={
                          item === 'AI agents'
                            ? 'toolkit-item toolkit-item--accent gradient-text-light font-semibold'
                            : 'toolkit-item font-medium text-[#0B1221]'
                        }
                      >
                        {item}
                      </span>
                      {itemIdx < group.items.length - 1 ? (
                        <span aria-hidden="true" className="mx-2.5 text-[#CBD5E1]">
                          ·
                        </span>
                      ) : null}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
