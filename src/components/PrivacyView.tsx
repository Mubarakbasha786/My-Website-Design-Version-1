import {ArrowLeft} from 'lucide-react';
import {CONTACT_INFO} from '../data/siteContent';

interface PrivacyViewProps {
  onBackHome: () => void;
}

export function PrivacyView({onBackHome}: PrivacyViewProps) {
  return (
    <article className="mx-auto w-full max-w-[760px] px-5 pb-24 pt-14 md:px-8">
      <button
        type="button"
        onClick={onBackHome}
        className="mb-8 inline-flex min-h-[44px] items-center gap-2 font-medium text-[#2563EB] transition-colors hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to home
      </button>

      <h1 className="mb-5 text-[clamp(2rem,1.4rem+2.2vw,2.65rem)] font-medium tracking-[-0.025em] text-[#0F172A]">
        Privacy policy
      </h1>

      <p className="mb-3 text-[#475569]">
        This website belongs to {CONTACT_INFO.name}, a {CONTACT_INFO.role}. It
        is designed to stay simple and respect your privacy.
      </p>

      <h2 className="mb-2.5 mt-9 text-[1.45rem] font-medium tracking-[-0.02em] text-[#0F172A]">
        What details are collected
      </h2>
      <p className="mb-3 text-[#475569]">
        When you fill in the project brief form on this page, the details you
        enter (your name, email, phone or WhatsApp number, company name, service
        choice, preferred start window and message) are only used inside your
        browser to prepare a pre-filled message for Gmail, WhatsApp or your
        default mail app. They are not stored on this website.
      </p>

      <h2 className="mb-2.5 mt-9 text-[1.45rem] font-medium tracking-[-0.02em] text-[#0F172A]">
        How your details are used
      </h2>
      <ul className="mb-3 list-disc space-y-2 pl-5 text-[#475569]">
        <li>To reply to your enquiry and discuss your project requirements.</li>
        <li>To prepare a written scope, timeline and quotation if requested.</li>
        <li>Never sold, rented or shared with third-party marketers.</li>
      </ul>

      <h2 className="mb-2.5 mt-9 text-[1.45rem] font-medium tracking-[-0.02em] text-[#0F172A]">
        Cookies and external links
      </h2>
      <p className="mb-3 text-[#475569]">
        This website does not set advertising or analytics cookies. Links to
        Gmail, WhatsApp and LinkedIn open those external services under their
        own privacy policies.
      </p>

      <h2 className="mb-2.5 mt-9 text-[1.45rem] font-medium tracking-[-0.02em] text-[#0F172A]">
        Your business data inside Zoho
      </h2>
      <p className="mb-3 text-[#475569]">
        For client projects, your records stay in your own Zoho account. Work is
        performed only with the access you grant, and you may revoke that access
        at any time.
      </p>

      <h2 className="mb-2.5 mt-9 text-[1.45rem] font-medium tracking-[-0.02em] text-[#0F172A]">
        Contact
      </h2>
      <p className="mb-3 text-[#475569]">
        If you have any questions about this policy or want previous email
        correspondence removed, contact{' '}
        <a
          href={`mailto:${CONTACT_INFO.email}`}
          className="text-[#2563EB] underline hover:text-[#0F172A]"
        >
          {CONTACT_INFO.email}
        </a>
        .
      </p>
    </article>
  );
}
