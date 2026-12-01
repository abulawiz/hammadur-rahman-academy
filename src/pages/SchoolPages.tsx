import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, MapPin } from 'lucide-react';
import { AcademicsSection } from '../components/AcademicsSection';
import { AdmissionsSection } from '../components/AdmissionsSection';
import { ContactSection } from '../components/ContactSection';
import { FacilitiesSection } from '../components/FacilitiesSection';
import { NewsEventsSection } from '../components/NewsEventsSection';
import { PageIntro } from '../components/PageIntro';
import { PrincipalWelcome } from '../components/PrincipalWelcome';
import { StudentLifeSection } from '../components/StudentLifeSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { ADMISSION_STEPS, SCHOOL_INFO } from '../data/schoolData';

export function AboutPage() {
  return <><PageIntro eyebrow="Our school" title="A place to learn with purpose and grow with confidence." description="Hammadur Rahman Academy Secondary School brings academic learning, character and a sense of community together in Lafia." /><PrincipalWelcome /><TestimonialsSection /></>;
}

export function AcademicsPage() {
  const navigate = useNavigate();
  return <><PageIntro eyebrow="Academics" title="Build a strong foundation for what comes next." description="Explore our junior and senior secondary pathways, with programs shaped around curiosity, careful study and character." /><AcademicsSection onOpenApply={() => navigate('/admissions/apply')} /><section className="bg-[#fbfaf6] py-12 dark:bg-[#102d20]"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8"><div><p className="text-sm font-semibold text-[#173b2b] dark:text-emerald-50">Need help choosing a class or pathway?</p><p className="mt-1 text-sm text-[#647368] dark:text-emerald-100/65">Speak with the admissions team about entry requirements.</p></div><Link to="/contact" className="inline-flex items-center gap-2 text-sm font-bold text-[#145b3a] dark:text-school-gold">Contact admissions <ArrowRight aria-hidden="true" className="size-4" /></Link></div></section></>;
}

export function AdmissionsPage() {
  const navigate = useNavigate();
  return <><PageIntro eyebrow="Admissions" title="Start your application, one step at a time." description="Tell us about the student and their guardian. The admissions team will follow up with screening and enrollment details." /><AdmissionsSection onOpenApply={() => navigate('/admissions/apply')} /><section className="bg-[#fbfaf6] py-16 text-[#173b2b] dark:bg-[#102d20] dark:text-emerald-50"><div className="mx-auto max-w-7xl px-5 sm:px-8"><div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:items-start"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6b18]">What happens next</p><h2 className="mt-3 font-heading text-3xl font-bold">From application to enrollment</h2><p className="mt-4 text-sm leading-7 text-[#5a6b5f] dark:text-emerald-100/70">Submit the online form to receive an application reference. Our admissions office will contact you about current intake details and next steps.</p><Link to="/admissions/apply" className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#145b3a] px-4 py-3 text-sm font-bold text-white hover:bg-[#0f482d]">Start an application <ArrowRight aria-hidden="true" className="size-4" /></Link></div><ol className="grid gap-3 sm:grid-cols-2">{ADMISSION_STEPS.map((step) => <li key={step.step} className="rounded-lg border border-[#e1e6dc] bg-white p-5 dark:border-emerald-900 dark:bg-[#153a29]"><span className="text-xs font-extrabold tracking-widest text-[#9a781d]">{step.step}</span><h3 className="mt-3 font-heading text-base font-bold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-[#647368] dark:text-emerald-100/65">{step.description}</p></li>)}</ol></div><div className="mt-10 flex flex-col gap-3 border-t border-[#e1e6dc] pt-6 text-sm text-[#647368] dark:border-emerald-900 dark:text-emerald-100/65 sm:flex-row sm:gap-8"><span className="inline-flex items-center gap-2"><MapPin aria-hidden="true" className="size-4 text-[#9a781d]" />{SCHOOL_INFO.location}</span><span className="inline-flex items-center gap-2"><CalendarDays aria-hidden="true" className="size-4 text-[#9a781d]" />Contact the office for current intake dates</span></div></div></section></>;
}

export function CampusPage() {
  return <><PageIntro eyebrow="Campus & student life" title="A school day shaped by learning, care and community." description="Discover the spaces and activities that support students in and beyond the classroom." /><FacilitiesSection /><StudentLifeSection /></>;
}

export function NewsPage() {
  return <><PageIntro eyebrow="School bulletin" title="News, announcements and the school calendar." description="Browse published notices and upcoming exam schedules shared by the school." /><NewsEventsSection /></>;
}

export function ContactPage() {
  return <><PageIntro eyebrow="Get in touch" title="We would be glad to hear from you." description="Contact the Lafia campus with questions about admissions, academics or school life." /><ContactSection /></>;
}

export function NotFoundPage() {
  return <main className="grid min-h-[55vh] place-items-center bg-[#f6f5ef] px-5 text-center text-[#173b2b] dark:bg-[#102d20] dark:text-emerald-50"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6b18]">Page not found</p><h1 className="mt-3 font-heading text-3xl font-bold">We couldn&apos;t find that page.</h1><p className="mt-3 text-sm text-[#647368] dark:text-emerald-100/65">Try one of the school pages instead.</p><Link to="/" className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#145b3a] px-4 py-3 text-sm font-bold text-white">Return home <Check aria-hidden="true" className="size-4" /></Link></div></main>;
}
