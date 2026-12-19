import {
  ArrowRight,
  Check,
  CloudUpload,
  LayoutTemplate,
  Package,
  Webhook,
  Workflow,
} from 'lucide-react';
import {AI_AGENT_CHECKS, SERVICES} from '../data/siteContent';
import {useServicesSectionMotion} from '../hooks/useScrollEffects';

interface ServicesSectionProps {
  onJumpToContact: () => void;
}

function renderServiceIcon(title: string) {
  switch (title) {
    case 'AI agents':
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
          <circle cx="12" cy="12" r="3" />
          <circle cx="12" cy="4.5" r="1.75" />
          <circle cx="5.5" cy="17" r="1.75" />
          <circle cx="18.5" cy="17" r="1.75" />
          <path d="M12 6.25V9" />
          <path d="m7 15.9 2.55-2.1" />
          <path d="m17 15.9-2.55-2.1" />
        </svg>
      );
    case 'Custom Creator apps':
      return (
        <LayoutTemplate
          className="h-[18px] w-[18px]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      );
    case 'CRM and sales automation':
      return (
        <Workflow
          className="h-[18px] w-[18px]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      );
    case 'Books and Inventory':
      return (
        <Package
          className="h-[18px] w-[18px]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      );
    case 'Zoho One rollout':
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
          <rect className="service-suite-tile service-suite-tile--tl" x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect className="service-suite-tile service-suite-tile--tr" x="13.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect className="service-suite-tile service-suite-tile--bl" x="3.5" y="13.5" width="7" height="7" rx="1.5" />
          <rect className="service-suite-tile service-suite-tile--br" x="13.5" y="13.5" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'Local-to-cloud migration':
      return (
        <CloudUpload
          className="h-[18px] w-[18px]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      );
    default:
      return (
        <Webhook
          className="h-[18px] w-[18px]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      );
  }
}

export function ServicesSection({onJumpToContact}: ServicesSectionProps) {
  useServicesSectionMotion();

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="stack-section stack-section--raised z-[3] border-t border-[#E2E8F0] bg-[#F4F6FB] pt-[80px] lg:pt-[112px]"
    >
      <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
        <div
          data-services-header
          className="services-header-wrap mb-12 flex max-w-[660px] flex-col gap-3"
        >
          <p
            data-services-header-item
            className="services-header-item font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]"
          >
            Services
          </p>
          <h2
            id="services-title"
            data-services-header-item
            className="services-header-item text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
          >
            What I build for{' '}
            <span className="gradient-text-light">your team</span>
          </h2>
          <p
            data-services-header-item
            className="services-header-item text-[1.1rem] text-[#475569]"
          >
            Each project ends with a system your people use every day, not a
            demo.
          </p>
        </div>

        <article
          data-service-reveal="card"
          data-service-index={0}
          aria-labelledby="agent-title"
          className="service-card feature-gradient-frame mb-6 grid gap-8 rounded-[16px] p-7 md:p-10 lg:grid-cols-2 lg:gap-12"
        >
          <div className="flex flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="service-icon-badge service-icon-badge--ai inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#7C3AED]/25 bg-[#F4F6FB] text-[#7C3AED]">
                {renderServiceIcon('AI agents')}
              </div>
              <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#7C3AED]">
                New · AI agents
              </p>
            </div>
            <h3
              id="agent-title"
              className="text-[clamp(1.55rem,1.2rem+1.3vw,1.95rem)] font-medium tracking-[-0.02em] text-[#0B1221]"
            >
              An AI agent for your daily workflow
            </h3>
            <p className="text-[#475569]">
              One agent for a{' '}
              <span className="font-semibold text-[#0B1221]">small team</span>,
              or several agents across departments in a{' '}
              <span className="font-semibold text-[#0B1221]">
                larger business
              </span>
              . Each one connects to your Zoho apps, follows your rules and asks
              a person before anything sensitive happens.
            </p>
            <p className="pt-2 font-mono text-[0.8rem] text-[#2563EB]">
              AI agents · Zoho CRM, Books, Creator · Approval rules
            </p>
          </div>

          <div>
            <p className="mb-3.5 font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#475569]">
              What the agent handles
            </p>
            <ul className="flex flex-col gap-3">
              {AI_AGENT_CHECKS.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check
                    className="mt-1 h-[17px] w-[17px] shrink-0 text-[#2563EB]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span className="text-[#0B1221]">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, idx) => (
            <article
              key={service.title}
              data-service-reveal="card"
              data-service-index={idx + 1}
              className="service-card agency-card flex min-w-0 flex-col gap-3 rounded-[14px] border border-[#E2E8F0] bg-white p-7"
            >
              <div className="service-icon-badge mb-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-[#E2E8F0] bg-[#F4F6FB] text-[#2563EB]">
                {renderServiceIcon(service.title)}
              </div>
              <h3 className="text-[1.28rem] font-medium tracking-[-0.015em] text-[#0B1221]">
                {service.title}
              </h3>
              <p className="text-[0.98rem] leading-[1.65] text-[#475569]">
                {service.lead}
                {service.kw1 ? (
                  <span className="font-semibold text-[#0B1221]">
                    {service.kw1}
                  </span>
                ) : null}
                {service.mid}
                {service.kw2 ? (
                  <span className="font-semibold text-[#0B1221]">
                    {service.kw2}
                  </span>
                ) : null}
                {service.end}
              </p>
              <p className="mt-auto pt-3 font-mono text-[0.78rem] text-[#2563EB]">
                {service.meta.join(' · ')}
              </p>
            </article>
          ))}
        </div>

        <div
          data-service-reveal="cta"
          className="service-reveal mt-10 border-t border-[#E2E8F0] pt-6"
        >
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onJumpToContact();
            }}
            className="inline-cta-link group inline-flex items-center gap-2 text-[0.95rem] text-[#475569]"
          >
            <span>Have a similar requirement?</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] transition-colors group-hover:text-[#0B1221]">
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
  );
}
