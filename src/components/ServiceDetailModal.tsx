import {useEffect, useRef, useState} from 'react';
import {ArrowRight, MessageCircle, X} from 'lucide-react';
import type {ServiceBlueprint} from '../data/services';
import {CONTACT_INFO} from '../data/siteContent';

interface ServiceDetailModalProps {
  service: ServiceBlueprint | null;
  onClose: () => void;
  onDiscuss: (
    presetService: string,
    presetNote: string,
    options?: {focusFirstEmpty?: boolean},
  ) => void;
}

const COMPACT_STEP_LABELS = [
  'Requirement',
  'Approach',
  'Zoho & Logic',
  'Efficiency',
] as const;

export function ServiceDetailModal({
  service,
  onClose,
  onDiscuss,
}: ServiceDetailModalProps) {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (!service) return;
    setActiveStepIndex(0);
    skipRestoreFocusRef.current = false;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !panelRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !panelRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (!skipRestoreFocusRef.current) {
        lastFocusedRef.current?.focus?.();
      }
    };
  }, [service, onClose]);

  if (!service) return null;

  const activeStep = service.steps[activeStepIndex] ?? service.steps[0];
  const whatsappText = `Hi Mubarak, I'd like to discuss ${service.title} for my business.`;
  const whatsappHref = `https://wa.me/${CONTACT_INFO.whatsappDigits}?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div
      className="service-modal-backdrop fixed inset-0 z-[80] flex items-center justify-center bg-[#070C17]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="service-modal-panel relative flex max-h-[92vh] w-full max-w-[640px] flex-col overflow-y-auto rounded-[16px] border border-[#E2E8F0] bg-white p-5 shadow-[0_24px_60px_-22px_rgba(7,12,23,0.45)] sm:p-6"
      >
        {/* Header: Title, 1-line summary, muted Project docs pills */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="service-modal-title"
              className="font-[Outfit,system-ui,sans-serif] text-[1.35rem] font-medium tracking-[-0.02em] leading-[1.25] text-[#0B1221]"
            >
              {service.title}
            </h3>
            <p className="mt-1.5 text-[0.94rem] leading-[1.55] text-[#475569]">
              {service.summary}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close solution blueprint"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-transparent text-[#475569] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#0B1221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[0.7rem] font-medium tracking-[0.04em] uppercase text-[#64748B]">
            Project docs
          </span>
          {service.documents.map((doc) => (
            <span
              key={doc.title}
              title={doc.preview}
              className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-[0.75rem] font-medium text-[#475569]"
            >
              {doc.title}
            </span>
          ))}
        </div>

        {/* Compact 4-step flow (Requirement → Approach → Zoho & Logic → Efficiency) */}
        <div className="mt-5 border-t border-[#E2E8F0] pt-4">
          <div
            role="tablist"
            aria-label="Implementation flow steps"
            className="flex flex-wrap items-center gap-1 sm:gap-1.5"
          >
            {service.steps.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const shortLabel = COMPACT_STEP_LABELS[idx] ?? step.label;
              return (
                <div key={step.stepNumber} className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    id={`blueprint-step-tab-${idx}`}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls={`blueprint-step-panel-${idx}`}
                    onClick={() => setActiveStepIndex(idx)}
                    onKeyDown={(e) => {
                      let nextIdx: number | null = null;
                      if (e.key === 'ArrowRight') {
                        nextIdx = (idx + 1) % service.steps.length;
                      } else if (e.key === 'ArrowLeft') {
                        nextIdx =
                          (idx - 1 + service.steps.length) % service.steps.length;
                      } else if (e.key === 'Home') {
                        nextIdx = 0;
                      } else if (e.key === 'End') {
                        nextIdx = service.steps.length - 1;
                      }
                      if (nextIdx !== null) {
                        e.preventDefault();
                        setActiveStepIndex(nextIdx);
                        tabRefs.current[nextIdx]?.focus();
                      }
                    }}
                    className={`rounded-[7px] px-2.5 py-1.5 text-[0.81rem] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isActive
                        ? 'bg-[#0B1221] text-white'
                        : 'bg-transparent text-[#475569] hover:bg-[#F4F6FB] hover:text-[#0B1221]'
                    }`}
                  >
                    {shortLabel}
                  </button>
                  {idx < service.steps.length - 1 ? (
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[#CBD5E1]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          <div
            key={activeStep.stepNumber}
            id={`blueprint-step-panel-${activeStepIndex}`}
            role="tabpanel"
            aria-labelledby={`blueprint-step-tab-${activeStepIndex}`}
            className="accordion-panel-enter mt-3.5 min-h-[76px] border-t border-[#F1F5F9] pt-3.5"
          >
            <p className="font-mono text-[0.72rem] font-medium text-[#2563EB]">
              {activeStep.stepNumber} · {activeStep.label}
            </p>
            <p className="mt-1 text-[0.93rem] leading-[1.6] text-[#334155]">
              {activeStep.detail}
            </p>
          </div>
        </div>

        {/* Footer: 1 primary CTA + 1 subtle secondary link */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            onClick={() => {
              const {title, presetService, presetNote} = service;
              const topicNote = presetNote
                .toLowerCase()
                .includes(title.toLowerCase())
                ? presetNote
                : `Regarding: ${title}\n${presetNote}`;
              skipRestoreFocusRef.current = true;
              onClose();
              onDiscuss(presetService, topicNote, {focusFirstEmpty: true});
            }}
            className="btn-accent-primary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[8px] px-4.5 text-[0.9rem] font-medium"
          >
            Discuss {service.title}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-[0.88rem] font-medium text-[#475569] transition-colors hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
