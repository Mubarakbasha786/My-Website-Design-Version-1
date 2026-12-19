import {useState} from 'react';
import {ArrowRight, Plus} from 'lucide-react';
import {EXPERIENCE, FAQS, PACKAGES} from '../data/siteContent';
import {useFaqSectionMotion} from '../hooks/useScrollEffects';

interface ExperienceAndFaqSectionsProps {
  onSelectPackage: (service: string, note: string) => void;
  onJumpToContact: () => void;
}

export function ExperienceAndFaqSections({
  onSelectPackage,
  onJumpToContact,
}: ExperienceAndFaqSectionsProps) {
  const [openExpIndex, setOpenExpIndex] = useState<number | null>(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  useFaqSectionMotion();

  return (
    <>
      <section
        id="experience"
        aria-labelledby="exp-title"
        className="stack-section stack-section--raised z-[9] border-t border-[#E2E8F0] bg-white pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-reveal
            className="reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              Experience
            </p>
            <h2
              id="exp-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              Where I have <span className="gradient-text-light">worked</span>
            </h2>
            <p className="text-[1.1rem] text-[#475569]">
              Select a company to read what I did there.
            </p>
          </div>

          <div
            data-reveal
            className="reveal max-w-[860px] border-b border-[#E2E8F0]"
          >
            {EXPERIENCE.map((item, idx) => {
              const isOpen = openExpIndex === idx;
              const panelId = `exp-panel-${idx}`;
              return (
                <div key={item.company} className="border-t border-[#E2E8F0]">
                  <button
                    id={`exp-trigger-${idx}`}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenExpIndex(isOpen ? null : idx)}
                    className="group flex min-h-[48px] w-full items-center justify-between gap-4 py-[22px] text-left"
                  >
                    <span>
                      <span className="block font-[Outfit,system-ui,sans-serif] text-[clamp(1.25rem,1.1rem+0.7vw,1.5rem)] font-medium tracking-[-0.015em] leading-[1.3] text-[#0B1221] transition-colors group-hover:text-[#2563EB]">
                        {item.company}
                      </span>
                      <span className="block text-[0.98rem] font-medium text-[#2563EB]">
                        {item.role}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`accordion-toggle-icon grid h-9 w-9 shrink-0 place-items-center rounded-[8px] border border-[#E2E8F0] bg-[#F4F6FB] text-[#0B1221] group-hover:border-[#2563EB]/40 ${
                        isOpen ? 'is-open' : ''
                      }`}
                    >
                      <Plus
                        className={`h-[18px] w-[18px] transition-transform duration-200 ${
                          isOpen ? 'rotate-45' : ''
                        }`}
                        strokeWidth={2}
                      />
                    </span>
                  </button>

                  {isOpen ? (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={`exp-trigger-${idx}`}
                      className="accordion-panel-enter flex max-w-[42rem] flex-col gap-3 pb-[26px] text-[#475569]"
                    >
                      {item.when ? (
                        <span className="font-mono text-[0.78rem] font-medium text-[#7C3AED]">
                          {item.when}
                        </span>
                      ) : null}
                      <p>{item.description}</p>
                      <p className="font-mono text-[0.8rem] text-[#475569]">
                        {item.focus}
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="packages"
        aria-labelledby="packages-title"
        className="stack-section stack-section--raised z-[10] border-t border-[#E2E8F0] bg-[#F4F6FB] pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-reveal
            className="reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              Working together
            </p>
            <h2
              id="packages-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              Three ways to <span className="gradient-text-light">start</span>
            </h2>
            <p className="text-[1.1rem] text-[#475569]">
              Every project is priced after a short conversation, so you only
              pay for what you need.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-5">
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.num}
                data-reveal
                className={`reveal agency-card flex w-full max-w-[380px] min-w-0 flex-col gap-3.5 rounded-[16px] p-7 md:w-[calc(50%-10px)] md:max-w-[390px] lg:w-[calc(33.333%-13.333px)] lg:max-w-none ${
                  pkg.primary
                    ? 'feature-gradient-frame'
                    : 'border border-[#E2E8F0] bg-white'
                }`}
              >
                <span className="font-mono text-[0.78rem] text-[#475569]">
                  {pkg.num}
                </span>
                <h3 className="text-[1.35rem] font-medium tracking-[-0.015em] text-[#0B1221]">
                  {pkg.title}
                </h3>
                <p className="text-[0.98rem] leading-[1.65] text-[#475569]">
                  {pkg.description}
                </p>
                <ul className="my-1 mb-3 flex flex-col gap-2 text-[0.95rem] text-[#475569]">
                  {pkg.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[0.68em] h-[5px] w-[5px] shrink-0 rounded-full bg-[#2563EB]"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() =>
                    onSelectPackage(pkg.presetService, pkg.presetNote)
                  }
                  className={`mt-auto inline-flex min-h-[48px] shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] px-6 text-[0.96rem] font-medium ${
                    pkg.primary ? 'btn-accent-primary' : 'btn-navy-secondary'
                  }`}
                >
                  {pkg.ctaLabel}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-title"
        className="stack-section stack-section--raised z-[11] border-t border-[#E2E8F0] bg-white pt-[80px] lg:pt-[112px]"
      >
        <div className="stack-inner mx-auto w-full max-w-[1128px] px-5 md:px-8">
          <div
            data-faq-reveal
            data-faq-index={0}
            className="faq-reveal mb-12 flex max-w-[660px] flex-col gap-3"
          >
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              FAQ
            </p>
            <h2
              id="faq-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              Questions <span className="gradient-text-light">answered</span>
            </h2>
          </div>

          <div className="max-w-[820px] border-b border-[#E2E8F0]">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const panelId = `faq-panel-${idx}`;
              return (
                <div
                  key={faq.q}
                  data-faq-reveal
                  data-faq-index={idx + 1}
                  className="faq-reveal border-t border-[#E2E8F0]"
                >
                  <button
                    id={`faq-trigger-${idx}`}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="group flex min-h-[48px] w-full items-center justify-between gap-5 py-5 text-left font-[Outfit,system-ui,sans-serif] text-[1.15rem] font-medium tracking-[-0.015em] leading-[1.35] text-[#0B1221] transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    <span>{faq.q}</span>
                    <span
                      aria-hidden="true"
                      className={`accordion-toggle-icon grid h-8 w-8 shrink-0 place-items-center rounded-[8px] border border-[#E2E8F0] bg-[#F4F6FB] text-[#0B1221] group-hover:border-[#2563EB]/40 ${
                        isOpen ? 'is-open' : ''
                      }`}
                    >
                      <Plus
                        className={`faq-chevron-icon h-4 w-4 ${
                          isOpen ? 'is-open' : ''
                        }`}
                        strokeWidth={2}
                      />
                    </span>
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={`faq-trigger-${idx}`}
                    aria-hidden={!isOpen}
                    className={`faq-accordion-content ${isOpen ? 'is-open' : ''}`}
                  >
                    <div className="faq-accordion-inner">
                      <p className="max-w-[44rem] pb-[22px] text-[#475569]">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            data-faq-reveal
            data-faq-index={FAQS.length + 1}
            className="faq-reveal mt-8"
          >
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onJumpToContact();
              }}
              className="inline-cta-link group inline-flex items-center gap-2 text-[0.95rem] text-[#475569]"
            >
              <span>Still have a question?</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#2563EB] transition-colors group-hover:text-[#0B1221]">
                Send a quick message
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
    </>
  );
}
