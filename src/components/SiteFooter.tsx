import { Link } from 'react-router-dom';
import { ArrowUpRight, GraduationCap } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolData';

const currentYear = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-emerald-900 bg-[#0d2f21] text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.2fr_.8fr_.8fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-3" aria-label="Hammadur Rahman Academy home">
            <span className="grid size-10 place-items-center rounded-lg bg-school-gold text-[#143b2a]"><GraduationCap aria-hidden="true" className="size-5" /></span>
            <span className="font-heading text-sm font-bold">Hammadur Rahman Academy</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-emerald-100/70">A school community in Lafia focused on learning, character and a sense of purpose.</p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-school-gold">Explore</h2>
          <div className="mt-4 grid gap-2 text-sm text-emerald-100/75">
            <Link className="hover:text-white" to="/academics">Academics</Link>
            <Link className="hover:text-white" to="/admissions">Admissions</Link>
            <Link className="hover:text-white" to="/campus">Campus life</Link>
            <Link className="hover:text-white" to="/news">News & calendar</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-school-gold">Get in touch</h2>
          <address className="mt-4 grid gap-2 text-sm not-italic leading-6 text-emerald-100/75">
            <span>{SCHOOL_INFO.location}</span>
            <a className="hover:text-white" href={`tel:${SCHOOL_INFO.phone}`}>{SCHOOL_INFO.phone}</a>
            <a className="inline-flex items-center gap-1.5 hover:text-white" href={`mailto:${SCHOOL_INFO.email}`}>{SCHOOL_INFO.email}<ArrowUpRight aria-hidden="true" className="size-3.5" /></a>
          </address>
        </div>
      </div>
      <div className="border-t border-emerald-800/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-4 text-xs text-emerald-100/55 sm:px-8 sm:flex-row sm:items-center sm:justify-between">
          <span>© {currentYear} Hammadur Rahman Academy Secondary School</span>
          <div className="flex gap-4">
            <Link to="/student-portal" className="hover:text-white">Student results</Link>
            <Link to="/fees" className="hover:text-white">School fees</Link>
            <Link to="/staff" className="hover:text-white">Staff sign in</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
