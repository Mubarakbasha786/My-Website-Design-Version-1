import {CONTACT_INFO, NAV_LINKS} from '../data/siteContent';

interface FooterProps {
  onNavigateHome: (hash?: string) => void;
  onOpenPrivacy: () => void;
}

export function Footer({onNavigateHome, onOpenPrivacy}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-[13] border-t border-white/10 bg-[#070C17] pb-8 pt-14 text-[#CBD5E1]">
      <div className="mx-auto w-full max-w-[1128px] px-5 md:px-8">
        <div className="grid gap-9 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              aria-label={`${CONTACT_INFO.brandName} home`}
              className="brand-link inline-flex min-h-[44px] items-center whitespace-nowrap"
            >
              <img
                src="/assets/synqora-logo-dark.png"
                alt={CONTACT_INFO.brandName}
                width={734}
                height={228}
                loading="lazy"
                decoding="async"
                className="h-8 w-auto shrink-0 object-contain"
              />
            </a>
            <p className="mt-3.5 max-w-[22rem] text-[0.95rem] leading-[1.65] text-[#94A3B8]">
              {CONTACT_INFO.brandName} builds Zoho Creator apps, automation,
              integrations and AI agents for growing businesses.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="mb-3 font-mono text-[0.76rem] font-medium tracking-[0.06em] uppercase text-white">
              Explore
            </h2>
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome(link.href);
                    }}
                    className="inline-flex min-h-[36px] items-center text-[0.95rem] text-[#94A3B8] hover:text-[#60A5FA]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-3 font-mono text-[0.76rem] font-medium tracking-[0.06em] uppercase text-white">
              Contact
            </h2>
            <ul>
              <li>
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="inline-flex min-h-[36px] items-center text-[0.95rem] text-[#94A3B8] hover:text-[#60A5FA]"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${CONTACT_INFO.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center text-[0.95rem] text-[#94A3B8] hover:text-[#60A5FA]"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center text-[0.95rem] text-[#94A3B8] hover:text-[#60A5FA]"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 font-mono text-[0.76rem] font-medium tracking-[0.06em] uppercase text-white">
              Legal
            </h2>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="inline-flex min-h-[36px] items-center text-[0.95rem] text-[#94A3B8] hover:text-[#60A5FA]"
                >
                  Privacy policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-[0.875rem] text-[#94A3B8]">
          <span>
            &copy; {year} {CONTACT_INFO.brandName} &mdash; {CONTACT_INFO.name}.
            All rights reserved.
          </span>
          <span>{CONTACT_INFO.role}</span>
        </div>
      </div>
    </footer>
  );
}
