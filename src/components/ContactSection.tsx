import {useEffect, useMemo, useRef, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Linkedin,
  Loader2,
  Mail,
  MessageCircle,
} from 'lucide-react';
import {
  CONTACT_INFO,
  SERVICE_OPTIONS,
  START_OPTIONS,
} from '../data/siteContent';

// ============================================================================
// GOOGLE SHEETS LEAD LOGGING CONFIGURATION
// Deployment ID (reference only): AKfycbxFjCalBhhvO52bffXRK4QjiNXR3u9ajYTEzzraYcYQRTINuf_8xD93h9o0wIJUJIqV
// ============================================================================
const GOOGLE_SHEET_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbxFjCalBhhvO52bffXRK4QjiNXR3u9ajYTEzzraYcYQRTINuf_8xD93h9o0wIJUJIqV/exec';

interface BriefPreset {
  service: string;
  note: string;
  id: number;
  focusFirstEmpty?: boolean;
}

interface ContactSectionProps {
  preset: BriefPreset | null;
  onOpenPrivacy: () => void;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  start: string;
  message: string;
  website: string; // honeypot
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

interface LeadPayload {
  date: string;
  timestamp: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  start: string;
  message: string;
  source_page: string;
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  service: 'Not sure yet',
  start: 'Within a month',
  message: '',
  website: '',
};

function formatDateYMD(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatProjectBrief(values: FormValues): string {
  const lines = ["Hi Mubarak, I'd like to discuss a Zoho project.", ''];
  if (values.name.trim()) lines.push(`Name: ${values.name.trim()}`);
  if (values.email.trim()) lines.push(`Email: ${values.email.trim()}`);
  if (values.company.trim()) lines.push(`Company: ${values.company.trim()}`);
  if (values.service.trim()) lines.push(`What I need: ${values.service.trim()}`);
  if (values.start.trim()) lines.push(`Start: ${values.start.trim()}`);
  if (values.phone.trim()) lines.push(`Phone: ${values.phone.trim()}`);
  if (values.message.trim()) {
    lines.push('');
    lines.push(values.message.trim());
  }
  return lines.join('\n');
}

function isWebhookConfigured(url: string): boolean {
  const trimmed = typeof url === 'string' ? url.trim() : '';
  return trimmed.length > 0 && /^https:\/\/.+\/exec(\?.*)?$/i.test(trimmed);
}

/** Neutralizes spreadsheet formula injection when leads are viewed in Google Sheets. */
function sanitizeSheetCell(value: string): string {
  const trimmed = value.trim();
  return /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
}

export function ContactSection({preset, onOpenPrivacy}: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [lastSubmittedBrief, setLastSubmittedBrief] = useState<string>('');
  const [lastSubmittedSubject, setLastSubmittedSubject] = useState<string>('Zoho project enquiry');
  const [copiedBrief, setCopiedBrief] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const lastAutoNoteRef = useRef<string>('');
  const valuesRef = useRef<FormValues>(values);
  valuesRef.current = values;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!preset) return;
    setSubmitStatus('idle');
    setStatusMessage('');

    const currentValues = valuesRef.current;
    const canReplaceMessage =
      !currentValues.message.trim() ||
      currentValues.message === lastAutoNoteRef.current;
    const nextMessage = canReplaceMessage ? preset.note : currentValues.message;
    if (canReplaceMessage) {
      lastAutoNoteRef.current = preset.note;
    }

    setValues((prev) => ({
      ...prev,
      service: preset.service,
      message:
        !prev.message.trim() || prev.message === lastAutoNoteRef.current || canReplaceMessage
          ? nextMessage
          : prev.message,
    }));

    if (!preset.focusFirstEmpty) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const focusTimer = window.setTimeout(
      () => {
        const snapshot = valuesRef.current;
        const target = !snapshot.name.trim()
          ? nameRef.current
          : !snapshot.email.trim()
            ? emailRef.current
            : !snapshot.message.trim()
              ? messageRef.current
              : messageRef.current;
        target?.focus({preventScroll: true});
      },
      prefersReduced ? 60 : 420,
    );

    return () => {
      window.clearTimeout(focusTimer);
    };
  }, [preset]);

  const liveBriefText = useMemo(() => formatProjectBrief(values), [values]);
  const activeBriefText = submitStatus === 'success' && lastSubmittedBrief ? lastSubmittedBrief : liveBriefText;

  const subject = useMemo(() => {
    if (submitStatus === 'success' && lastSubmittedSubject) return lastSubmittedSubject;
    const trimmedName = values.name.trim();
    return trimmedName
      ? `Zoho project enquiry from ${trimmedName}`
      : 'Zoho project enquiry';
  }, [submitStatus, lastSubmittedSubject, values.name]);

  const whatsappHref = useMemo(
    () =>
      `https://wa.me/${CONTACT_INFO.whatsappDigits}?text=${encodeURIComponent(activeBriefText)}`,
    [activeBriefText],
  );

  const gmailHref = useMemo(
    () =>
      `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_INFO.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(activeBriefText)}`,
    [subject, activeBriefText],
  );

  const mailtoHref = useMemo(
    () =>
      `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(activeBriefText)}`,
    [subject, activeBriefText],
  );

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((prev) => ({...prev, [field]: value}));
    if (field in errors) {
      setErrors((prev) => ({...prev, [field]: undefined}));
    }
    if (submitStatus === 'error') {
      setSubmitStatus('idle');
      setStatusMessage('');
    }
  }

  function validate(): boolean {
    const nextErrors: FormErrors = {};
    let firstInvalid: HTMLElement | null = null;

    const name = values.name.trim();
    const email = values.email.trim();
    const phone = values.phone.trim();
    const message = values.message.trim();

    if (name.length < 2) {
      nextErrors.name = 'Please enter your name.';
      firstInvalid ??= nameRef.current;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
      firstInvalid ??= emailRef.current;
    }
    if (phone && !/^[+\d][\d\s().-]{5,28}$/.test(phone)) {
      nextErrors.phone =
        'Use digits, spaces and + only, for example +91 98765 43210.';
      firstInvalid ??= phoneRef.current;
    }
    if (message.length < 10) {
      nextErrors.message =
        'Please tell me a little more, at least 10 characters.';
      firstInvalid ??= messageRef.current;
    }

    setErrors(nextErrors);
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;
    // Honeypot spam protection
    if (values.website.trim()) return;
    if (!validate()) return;

    const now = new Date();
    const payload: LeadPayload = {
      date: formatDateYMD(now),
      timestamp: now.toISOString(),
      name: sanitizeSheetCell(values.name),
      email: sanitizeSheetCell(values.email),
      phone: sanitizeSheetCell(values.phone),
      company: sanitizeSheetCell(values.company),
      service: sanitizeSheetCell(values.service),
      start: sanitizeSheetCell(values.start),
      message: sanitizeSheetCell(values.message),
      source_page: `${window.location.origin}${window.location.pathname}`,
    };

    const briefSnapshot = formatProjectBrief(values);
    const subjectSnapshot = payload.name
      ? `Zoho project enquiry from ${payload.name}`
      : 'Zoho project enquiry';

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setStatusMessage('');
    setCopiedBrief(false);

    if (!isWebhookConfigured(GOOGLE_SHEET_WEBHOOK_URL)) {
      setIsSubmitting(false);
      setSubmitStatus('error');
      setStatusMessage(
        'Could not send the form right now. Please send your inquiry directly via WhatsApp or Gmail below.',
      );
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      // Google Apps Script Web Apps do not reply to CORS preflight OPTIONS
      // requests; text/plain + mode: 'no-cors' sends a simple POST with the
      // JSON body intact in e.postData.contents and resolves safely as opaque.
      const response = await fetch(GOOGLE_SHEET_WEBHOOK_URL.trim(), {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (response.type !== 'opaque' && !response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setLastSubmittedBrief(briefSnapshot);
      setLastSubmittedSubject(subjectSnapshot);
      setSubmitStatus('success');
      setStatusMessage(
        "Thank you! Your inquiry has been received. I'll get back to you shortly.",
      );
      setValues(INITIAL_VALUES);
      setErrors({});
    } catch {
      setSubmitStatus('error');
      setStatusMessage(
        'Could not send the form right now. Your details are still here—please send via WhatsApp or Gmail below.',
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  }

  async function handleCopyBrief() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    try {
      await navigator.clipboard.writeText(activeBriefText);
      setCopiedBrief(true);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedBrief(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedBrief(false);
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="stack-section stack-section--raised dark-grid-surface z-[12] bg-[#0B1221] py-[84px] lg:py-[116px]"
    >
      <div
        aria-hidden="true"
        className="ambient-orb ambient-orb--blue -left-24 top-12 h-[420px] w-[420px]"
      />
      <div
        aria-hidden="true"
        className="ambient-orb ambient-orb--violet -right-24 bottom-8 h-[420px] w-[420px]"
      />

      <div className="stack-inner relative mx-auto grid w-full max-w-[1128px] items-start gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div
          data-reveal
          className="reveal flex min-w-0 flex-col gap-[22px]"
        >
          <p className="font-mono text-[0.78rem] font-medium tracking-[0.06em] uppercase text-[#60A5FA]">
            Contact
          </p>
          <h2
            id="contact-title"
            className="text-[clamp(1.9rem,1.2rem+2.4vw,2.6rem)] font-medium tracking-[-0.025em] text-white"
          >
            Tell me what your team does{' '}
            <span className="gradient-text">by hand</span> today.
          </h2>
          <p className="text-[1.08rem] text-[#CBD5E1]">
            Send the project brief, or reach me directly below.
          </p>

          <div className="flex flex-col gap-3 pt-1">
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_INFO.email}&su=Zoho%20project%20enquiry`}
              target="_blank"
              rel="noopener noreferrer"
              className="agency-card-dark flex min-h-[64px] items-center gap-4 rounded-[12px] px-5 py-3.5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] border border-white/15 bg-white/10 text-[#60A5FA]">
                <Mail className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-mono text-[0.74rem] font-medium tracking-[0.06em] uppercase leading-[1.5] text-[#94A3B8]">
                  Email · opens Gmail
                </span>
                <span className="break-words text-[1.02rem] font-medium leading-[1.4] text-white">
                  {CONTACT_INFO.email}
                </span>
              </span>
            </a>

            <a
              href={`https://wa.me/${CONTACT_INFO.whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="agency-card-dark flex min-h-[64px] items-center gap-4 rounded-[12px] px-5 py-3.5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] border border-white/15 bg-white/10 text-[#60A5FA]">
                <MessageCircle className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-mono text-[0.74rem] font-medium tracking-[0.06em] uppercase leading-[1.5] text-[#94A3B8]">
                  WhatsApp · mobile
                </span>
                <span className="text-[1.02rem] font-medium leading-[1.4] text-white tabular-nums">
                  {CONTACT_INFO.phoneDisplay}
                </span>
              </span>
            </a>

            <a
              href={CONTACT_INFO.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="agency-card-dark flex min-h-[64px] items-center gap-4 rounded-[12px] px-5 py-3.5"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] border border-white/15 bg-white/10 text-[#60A5FA]">
                <Linkedin className="h-[19px] w-[19px]" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="font-mono text-[0.74rem] font-medium tracking-[0.06em] uppercase leading-[1.5] text-[#94A3B8]">
                  LinkedIn · opens profile
                </span>
                <span className="break-words text-[0.98rem] font-medium leading-[1.4] text-white">
                  {CONTACT_INFO.linkedinLabel}
                </span>
              </span>
            </a>
          </div>
        </div>

        <div
          data-reveal
          className="reveal flex min-w-0 flex-col gap-5 rounded-[16px] border border-white/15 bg-white p-6 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.55)] md:p-9"
        >
          {submitStatus === 'success' ? (
            <div className="accordion-panel-enter flex flex-col gap-5" role="status" aria-live="polite">
              <div className="flex items-start gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[8px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]">
                  <Check className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[1.5rem] font-medium tracking-[-0.02em] text-[#0B1221]">
                    Inquiry received
                  </h3>
                  <p className="mt-1 text-[0.96rem] leading-[1.6] text-[#475569]">
                    {statusMessage}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-navy-secondary inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] px-5 text-[0.94rem] font-medium"
                >
                  Follow up on WhatsApp
                </a>
                <a
                  href={gmailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-navy-secondary inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] px-5 text-[0.94rem] font-medium"
                >
                  Send a copy via Gmail
                </a>
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 px-2.5 text-[0.92rem] font-medium text-[#2563EB] hover:text-[#0B1221]"
                >
                  {copiedBrief ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy summary
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E2E8F0] pt-4 text-[0.92rem] text-[#475569]">
                <a
                  href={mailtoHref}
                  className="font-medium text-[#2563EB] underline hover:text-[#0B1221]"
                >
                  Open default mail app
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitStatus('idle');
                    setStatusMessage('');
                  }}
                  className="font-medium text-[#475569] hover:text-[#0B1221]"
                >
                  Send another inquiry
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <h3 className="text-[1.6rem] font-medium tracking-[-0.02em] text-[#0B1221]">
                  Project brief
                </h3>
                <p className="mt-1 text-[0.95rem] text-[#475569]">
                  Share a few details and I will reply with what I would build
                  and how long it takes.
                </p>
              </div>

              <form
                id="contact-form"
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-5"
              >
                <div className="grid gap-[18px] sm:grid-cols-2">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="f-name"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      Your name
                    </label>
                    <input
                      ref={nameRef}
                      id="f-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      required
                      disabled={isSubmitting}
                      value={values.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      aria-invalid={errors.name ? 'true' : undefined}
                      aria-describedby={errors.name ? 'e-name' : undefined}
                      className={`min-h-[46px] w-full rounded-[8px] border bg-white px-3.5 py-2.5 text-[0.98rem] leading-[1.4] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65 ${
                        errors.name ? 'border-[#B42318]' : 'border-[#CBD5E1]'
                      }`}
                    />
                    {errors.name ? (
                      <span
                        id="e-name"
                        className="text-[0.8125rem] leading-[1.4] text-[#B42318]"
                      >
                        {errors.name}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="f-email"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      Email
                    </label>
                    <input
                      ref={emailRef}
                      id="f-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={150}
                      required
                      disabled={isSubmitting}
                      value={values.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={errors.email ? 'true' : undefined}
                      aria-describedby={errors.email ? 'e-email' : undefined}
                      className={`min-h-[46px] w-full rounded-[8px] border bg-white px-3.5 py-2.5 text-[0.98rem] leading-[1.4] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65 ${
                        errors.email ? 'border-[#B42318]' : 'border-[#CBD5E1]'
                      }`}
                    />
                    {errors.email ? (
                      <span
                        id="e-email"
                        className="text-[0.8125rem] leading-[1.4] text-[#B42318]"
                      >
                        {errors.email}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="f-phone"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      Phone or WhatsApp{' '}
                      <span className="font-normal text-[#475569]">
                        (optional)
                      </span>
                    </label>
                    <input
                      ref={phoneRef}
                      id="f-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      maxLength={30}
                      disabled={isSubmitting}
                      value={values.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      aria-invalid={errors.phone ? 'true' : undefined}
                      aria-describedby={errors.phone ? 'e-phone' : undefined}
                      className={`min-h-[46px] w-full rounded-[8px] border bg-white px-3.5 py-2.5 text-[0.98rem] leading-[1.4] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65 ${
                        errors.phone ? 'border-[#B42318]' : 'border-[#CBD5E1]'
                      }`}
                    />
                    {errors.phone ? (
                      <span
                        id="e-phone"
                        className="text-[0.8125rem] leading-[1.4] text-[#B42318]"
                      >
                        {errors.phone}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="f-company"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      Company{' '}
                      <span className="font-normal text-[#475569]">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="f-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      maxLength={120}
                      disabled={isSubmitting}
                      value={values.company}
                      onChange={(e) => updateField('company', e.target.value)}
                      className="min-h-[46px] w-full rounded-[8px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[0.98rem] leading-[1.4] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65"
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="f-service"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      What do you need?
                    </label>
                    <select
                      id="f-service"
                      name="service"
                      disabled={isSubmitting}
                      value={values.service}
                      onChange={(e) => updateField('service', e.target.value)}
                      className="select-chevron min-h-[46px] w-full rounded-[8px] border border-[#CBD5E1] bg-white py-2.5 pl-3.5 pr-10 text-[0.98rem] leading-[1.4] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65"
                    >
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option === 'Creator app'
                            ? 'Custom Creator app'
                            : option === 'CRM setup'
                              ? 'CRM and sales automation'
                              : option === 'Integration'
                                ? 'Third-party integration'
                                : option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="f-start"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      When do you want to start?
                    </label>
                    <select
                      id="f-start"
                      name="start"
                      disabled={isSubmitting}
                      value={values.start}
                      onChange={(e) => updateField('start', e.target.value)}
                      className="select-chevron min-h-[46px] w-full rounded-[8px] border border-[#CBD5E1] bg-white py-2.5 pl-3.5 pr-10 text-[0.98rem] leading-[1.4] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65"
                    >
                      {START_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
                    <label
                      htmlFor="f-message"
                      className="text-[0.875rem] font-medium text-[#0B1221]"
                    >
                      What should change?
                    </label>
                    <textarea
                      ref={messageRef}
                      id="f-message"
                      name="message"
                      rows={5}
                      maxLength={3000}
                      required
                      disabled={isSubmitting}
                      value={values.message}
                      onChange={(e) => updateField('message', e.target.value)}
                      aria-invalid={errors.message ? 'true' : undefined}
                      aria-describedby={errors.message ? 'e-message' : undefined}
                      className={`min-h-[126px] w-full resize-y rounded-[8px] border bg-white px-3.5 py-2.5 text-[0.98rem] leading-[1.5] text-[#0B1221] transition-colors focus:border-[#2563EB] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]/20 disabled:opacity-65 ${
                        errors.message ? 'border-[#B42318]' : 'border-[#CBD5E1]'
                      }`}
                    />
                    {errors.message ? (
                      <span
                        id="e-message"
                        className="text-[0.8125rem] leading-[1.4] text-[#B42318]"
                      >
                        {errors.message}
                      </span>
                    ) : null}
                  </div>

                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="f-website">Leave this field empty</label>
                    <input
                      id="f-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(e) => updateField('website', e.target.value)}
                    />
                  </div>
                </div>

                {submitStatus === 'error' && statusMessage ? (
                  <div
                    role="alert"
                    className="accordion-panel-enter flex items-start gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[0.9rem] leading-[1.5] text-[#991B1B]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </div>
                ) : null}

                <p className="text-[0.84rem] text-[#475569]">
                  By sending this form you agree that I may use your details to
                  reply to you. See the{' '}
                  <button
                    type="button"
                    onClick={onOpenPrivacy}
                    className="font-medium text-[#2563EB] underline hover:text-[#0B1221]"
                  >
                    privacy policy
                  </button>
                  .
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting ? 'true' : undefined}
                    className="btn-accent-primary group inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-[8px] px-7 text-[0.98rem] font-medium disabled:cursor-not-allowed disabled:opacity-75"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send inquiry
                        <ArrowRight
                          className="h-4 w-4"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>
                </div>

                <p className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5 pt-1 text-[0.92rem] text-[#475569]">
                  <span>Or send the same message by</span>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center border-b border-[#2563EB] font-medium text-[#2563EB] transition-colors hover:border-[#0B1221] hover:text-[#0B1221]"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={gmailHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center border-b border-[#2563EB] font-medium text-[#2563EB] transition-colors hover:border-[#0B1221] hover:text-[#0B1221]"
                  >
                    Gmail
                  </a>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
