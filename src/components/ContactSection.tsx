import React, { useState, type FormEvent } from 'react';
import { SCHOOL_INFO } from '../data/schoolData';
import { Clock3, Mail, MapPin, Phone, Send } from 'lucide-react';

const contactMethods = [
  {
    label: 'Admissions',
    value: SCHOOL_INFO.email,
    href: `mailto:${SCHOOL_INFO.email}`,
    icon: Mail,
  },
  {
    label: 'School office',
    value: SCHOOL_INFO.phone,
    href: `tel:${SCHOOL_INFO.phone.replace(/[^+\d]/g, '')}`,
    icon: Phone,
  },
];

export const ContactSection: React.FC = () => {
  const [submission, setSubmission] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submission === 'sending') return;

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setSubmission('sending');
    setErrorMessage('');

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || 'We could not send your message. Please try again.');
      }

      form.reset();
      setSubmission('sent');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'We could not send your message. Please try again.');
      setSubmission('error');
    }
  };

  return (
    <section id="contact" className="border-t border-emerald-700/40 bg-[#034d28] py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-school-gold">Get in touch</p>
            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">We’re here to help.</h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-emerald-100/85 sm:text-base">
              Contact the school office for admissions, campus visits, term dates or general questions. For student records and account matters, please speak with the school directly.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {contactMethods.map(({ label, value, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                className="group flex min-h-32 items-start gap-4 rounded-xl border border-emerald-700/60 bg-[#023a1e] p-5 transition-colors hover:border-school-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school-gold"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-school-gold">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-emerald-200/75">{label}</span>
                  <span className="mt-2 block break-words text-sm font-semibold text-white group-hover:text-school-gold">{value}</span>
                </span>
              </a>
            ))}

            <form className="rounded-xl border border-emerald-700/60 bg-[#023a1e] p-5 sm:col-span-2 sm:p-6" onSubmit={handleSubmit}>
              <h3 className="text-lg font-semibold text-white">Send the school a message</h3>
              <p className="mt-1 text-sm leading-6 text-emerald-100/75">Your message is saved for the school office to follow up.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-emerald-50" htmlFor="inquiry-name">Your name</label>
                  <input className="min-h-11 w-full rounded-lg border border-emerald-700 bg-emerald-950/70 px-3 text-sm text-white placeholder:text-emerald-200/50 focus:border-school-gold focus:outline-none focus:ring-2 focus:ring-school-gold/40" id="inquiry-name" name="fullName" autoComplete="name" maxLength={120} required />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-emerald-50" htmlFor="inquiry-email">Email address</label>
                  <input className="min-h-11 w-full rounded-lg border border-emerald-700 bg-emerald-950/70 px-3 text-sm text-white placeholder:text-emerald-200/50 focus:border-school-gold focus:outline-none focus:ring-2 focus:ring-school-gold/40" id="inquiry-email" name="email" type="email" autoComplete="email" maxLength={254} required />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-emerald-50" htmlFor="inquiry-phone">Phone number</label>
                  <input className="min-h-11 w-full rounded-lg border border-emerald-700 bg-emerald-950/70 px-3 text-sm text-white placeholder:text-emerald-200/50 focus:border-school-gold focus:outline-none focus:ring-2 focus:ring-school-gold/40" id="inquiry-phone" name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={30} required />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-emerald-50" htmlFor="inquiry-type">What is this about?</label>
                  <select className="min-h-11 w-full rounded-lg border border-emerald-700 bg-emerald-950/70 px-3 text-sm text-white focus:border-school-gold focus:outline-none focus:ring-2 focus:ring-school-gold/40" id="inquiry-type" name="inquiryType" defaultValue="General Inquiry">
                    <option>General Inquiry</option>
                    <option>Admissions</option>
                    <option>Campus Visit</option>
                    <option>School Fees</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-emerald-50" htmlFor="inquiry-message">Message</label>
                  <textarea className="min-h-28 w-full resize-y rounded-lg border border-emerald-700 bg-emerald-950/70 px-3 py-2.5 text-sm text-white placeholder:text-emerald-200/50 focus:border-school-gold focus:outline-none focus:ring-2 focus:ring-school-gold/40" id="inquiry-message" name="message" maxLength={3000} required />
                  <p className="mt-2 text-xs leading-5 text-amber-100/80">Please don&apos;t include passwords, student records, or payment card details.</p>
                </div>
              </div>
              <div aria-live="polite" className="mt-4 text-sm" role="status">
                {submission === 'sent' && <p className="text-emerald-200">Your message has been saved. The school office will follow up.</p>}
                {submission === 'error' && <p className="text-rose-200">{errorMessage}</p>}
              </div>
              <button className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-school-gold px-5 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-70" disabled={submission === 'sending'} type="submit">
                <Send aria-hidden="true" className="h-4 w-4" />
                {submission === 'sending' ? 'Sending…' : 'Send message'}
              </button>
            </form>

            <div className="flex min-h-32 items-start gap-4 rounded-xl border border-emerald-700/60 bg-[#023a1e] p-5 sm:col-span-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-school-gold">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-200/75">Visit the campus</h3>
                <p className="mt-2 text-sm leading-6 text-white">{SCHOOL_INFO.location}</p>
                <p className="mt-1 text-xs text-emerald-200/75">{SCHOOL_INFO.poBox}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-xl border border-emerald-700/60 bg-[#023a1e] p-5 sm:col-span-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-school-gold">
                <Clock3 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-200/75">Office hours</h3>
                <p className="mt-2 text-sm text-white">{SCHOOL_INFO.hours}</p>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-10 border-t border-emerald-700/50 pt-5 text-xs leading-5 text-emerald-200/70">
          Contact messages are saved in the school database for office follow-up. Do not submit student records or payment details through this form.
        </p>
      </div>
    </section>
  );
};
