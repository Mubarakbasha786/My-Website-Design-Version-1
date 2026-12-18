import {Layers, Route, User} from 'lucide-react';
import {ABOUT_FACTS} from '../data/siteContent';
import {useAboutSectionMotion} from '../hooks/useScrollEffects';

function FactIcon({icon}: {icon: 'user' | 'route' | 'layers'}) {
  if (icon === 'user') {
    return <User className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  if (icon === 'route') {
    return <Route className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
  }
  return <Layers className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />;
}

export function AboutSection() {
  useAboutSectionMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="stack-section stack-section--raised z-[2] bg-white pt-[80px] lg:pt-[112px]"
    >
      <div className="stack-inner mx-auto grid w-full max-w-[1128px] items-start gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-[72px]">
        <div data-about-reveal="copy" className="about-reveal">
          <div className="mb-9 flex max-w-[660px] flex-col gap-3">
            <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#2563EB]">
              About
            </p>
            <h2
              id="about-title"
              className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-[#0B1221]"
            >
              A Zoho developer who starts with{' '}
              <span className="gradient-text-light">your process</span>
            </h2>
          </div>

          <div className="flex flex-col gap-[18px] text-[#475569]">
            <p>
              I'm Mubarak Basha, a{' '}
              <span className="font-semibold text-[#0B1221]">
                certified Zoho Developer
              </span>
              . I help businesses leave local and manual systems behind and run
              on connected, cloud-based Zoho apps.
            </p>
            <p>
              My core tools are Zoho Creator and Deluge scripting, together with
              Zoho CRM, Books, Inventory and Zoho One. I also build integrations
              between Zoho and the other software your business already uses.
            </p>
            <p>
              You work directly with the person who builds your system, from the
              first conversation to training and support.
            </p>
          </div>
        </div>

        <ul className="grid gap-4">
          {ABOUT_FACTS.map((fact, idx) => (
            <li
              key={fact.title}
              data-about-reveal="fact"
              data-about-index={idx}
              className="about-fact-card agency-card flex gap-4 rounded-[14px] border border-[#E2E8F0] bg-[#F4F6FB]/65 px-6 py-5"
            >
              <span className="about-fact-icon grid h-11 w-11 shrink-0 place-items-center rounded-[10px] border border-[#E2E8F0] bg-white text-[#2563EB] shadow-[0_2px_8px_rgba(11,18,33,0.04)]">
                <FactIcon icon={fact.icon} />
              </span>
              <div>
                <h3 className="mb-1 text-[1.15rem] font-medium tracking-[-0.015em] text-[#0B1221]">
                  {fact.title}
                </h3>
                <p className="text-[0.9688rem] leading-[1.6] text-[#475569]">
                  {fact.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
