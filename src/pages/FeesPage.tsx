import { ArrowRight, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../components/PageIntro';
import { SCHOOL_INFO } from '../data/schoolData';

export function FeesPage() {
  return (
    <>
      <PageIntro eyebrow="School fees" title="Information for parents and guardians." description="Contact the school for current fee information and guidance on making a payment." />
      <section className="bg-[#fbfaf6] py-14 text-[#173b2b] dark:bg-[#102d20] dark:text-emerald-50 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 sm:px-8 lg:flex-row lg:gap-20">
          <div className="max-w-xl flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6b18] dark:text-school-gold">Payment information</p>
            <h2 className="mt-3 font-heading text-3xl font-bold">Online payment is not available yet.</h2>
            <p className="mt-4 text-sm leading-7 text-[#5a6b5f] dark:text-emerald-100/75">Please contact the school to confirm the fees for your student and the available payment arrangements. No payment can be made on this page.</p>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#145b3a] px-5 py-3 text-sm font-bold text-white hover:bg-[#0f482d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b]">Contact the school <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          <div className="flex-1 rounded-xl border border-[#dce3d9] bg-white p-6 dark:border-emerald-900 dark:bg-[#153a29] sm:p-8">
            <h3 className="font-heading text-xl font-bold">How can we help?</h3>
            <p className="mt-3 text-sm leading-6 text-[#5a6b5f] dark:text-emerald-100/75">Our school office can help with fee schedules, payment instructions and questions about existing payments.</p>
            <div className="mt-6 flex flex-col gap-4 text-sm font-semibold">
              <a href={`tel:${SCHOOL_INFO.phone}`} className="inline-flex items-center gap-3 text-[#145b3a] hover:underline dark:text-school-gold"><Phone aria-hidden="true" className="size-4" />{SCHOOL_INFO.phone}</a>
              <a href={`mailto:${SCHOOL_INFO.infoEmail}`} className="inline-flex items-center gap-3 break-all text-[#145b3a] hover:underline dark:text-school-gold"><Mail aria-hidden="true" className="size-4 shrink-0" />{SCHOOL_INFO.infoEmail}</a>
            </div>
            <p className="mt-6 text-sm text-[#5a6b5f] dark:text-emerald-100/75">{SCHOOL_INFO.hours}</p>
          </div>
        </div>
      </section>
    </>
  );
}
