import { ArrowRight, BookOpen, ClipboardList, KeyRound, UsersRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Hero } from '../components/Hero';

const destinations = [
  { to: '/academics', icon: BookOpen, label: 'Explore academics', description: 'Find our junior and senior school pathways.' },
  { to: '/admissions', icon: ClipboardList, label: 'Admissions', description: 'Understand the process and submit an application.' },
  { to: '/student-portal', icon: KeyRound, label: 'Student results', description: 'Open a secure results lookup with your school PIN.' },
];

export function HomePage() {
  const navigate = useNavigate();

  return (
    <>
      <Hero
        onOpenApply={() => navigate('/admissions/apply')}
        onOpenPortal={() => navigate('/student-portal')}
        onExploreAcademics={() => navigate('/academics')}
      />
      <section className="bg-[#fbfaf6] py-14 text-[#173b2b] dark:bg-[#102d20] dark:text-emerald-50 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 border-b border-[#e2e6dd] pb-7 sm:flex-row sm:items-end sm:justify-between dark:border-emerald-900">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6b18]">Your next step</p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">Find your way around HRA</h2>
            </div>
            <Link to="/about" className="inline-flex items-center gap-2 text-sm font-bold text-[#145b3a] hover:underline dark:text-school-gold">Meet our school <ArrowRight aria-hidden="true" className="size-4" /></Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {destinations.map(({ to, icon: Icon, label, description }) => (
              <Link key={to} to={to} className="group rounded-lg border border-[#e1e6dc] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#a9bba9] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] dark:border-emerald-900 dark:bg-[#153a29]">
                <span className="grid size-10 place-items-center rounded-md bg-[#edf3ec] text-[#145b3a] dark:bg-emerald-900/70 dark:text-school-gold"><Icon aria-hidden="true" className="size-5" /></span>
                <h3 className="mt-5 font-heading text-base font-bold group-hover:text-[#145b3a] dark:group-hover:text-school-gold">{label}</h3>
                <p className="mt-2 text-sm leading-6 text-[#647368] dark:text-emerald-100/65">{description}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#145b3a] dark:text-school-gold">Open page <ArrowRight aria-hidden="true" className="size-3.5" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-[#145b3a] py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-start gap-3"><UsersRound aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-school-gold" /><p className="max-w-2xl text-sm leading-6 text-emerald-50/90">A welcoming school community built around strong learning, personal responsibility and respect.</p></div>
          <Link to="/contact" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-school-gold hover:text-white">Contact the school <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </div>
      </section>
    </>
  );
}
