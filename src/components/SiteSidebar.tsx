import { NavLink, Link } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  Home,
  Info,
  Mail,
  Newspaper,
  ShieldCheck,
  UserRound,
  UsersRound,
} from 'lucide-react';

const currentYear = new Date().getFullYear();

const schoolPages = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'About the school', to: '/about', icon: Info },
  { label: 'Academics', to: '/academics', icon: BookOpen },
  { label: 'Admissions', to: '/admissions', icon: GraduationCap },
  { label: 'Campus life', to: '/campus', icon: UsersRound },
  { label: 'News & calendar', to: '/news', icon: CalendarDays },
  { label: 'Contact', to: '/contact', icon: Mail },
];

export function SiteSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-72 shrink-0 overflow-y-auto border-l border-[#dce3d9] bg-[#f3f2eb] text-[#173b2b] dark:border-emerald-900 dark:bg-[#08261b] dark:text-emerald-50 lg:block" aria-label="School navigation sidebar">
      <div className="flex min-h-full flex-col px-5 py-6">
        <Link to="/" className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b]" aria-label="Hammadur Rahman Academy home">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#145b3a] text-[#f2d574]">
            <GraduationCap aria-hidden="true" className="size-6" />
          </span>
          <span>
            <span className="block font-heading text-sm font-extrabold leading-tight">Hammadur Rahman Academy</span>
            <span className="mt-1 block text-[11px] text-[#68776b] dark:text-emerald-100/60">Secondary School · Lafia</span>
          </span>
        </Link>

        <div className="mb-3 mt-10 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#738075] dark:text-emerald-100/50">Explore the school</div>
        <nav aria-label="Main navigation" className="flex flex-col gap-1">
          {schoolPages.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] ${isActive ? 'bg-[#145b3a] text-white shadow-sm dark:bg-emerald-800 dark:text-school-gold' : 'text-[#526257] hover:bg-white/80 hover:text-[#145b3a] dark:text-emerald-100/75 dark:hover:bg-emerald-900/60 dark:hover:text-white'}`}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="my-6 border-t border-[#dce3d9] dark:border-emerald-900" />
        <p className="px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#738075] dark:text-emerald-100/50">Portals & services</p>
        <div className="mt-3 flex flex-col gap-1">
          <Link to="/student-portal" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#526257] transition-colors hover:bg-white/80 hover:text-[#145b3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] dark:text-emerald-100/75 dark:hover:bg-emerald-900/60 dark:hover:text-white">
            <UserRound aria-hidden="true" className="size-4 shrink-0" /> Student results
          </Link>
          <Link to="/admissions/apply" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#526257] transition-colors hover:bg-white/80 hover:text-[#145b3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] dark:text-emerald-100/75 dark:hover:bg-emerald-900/60 dark:hover:text-white">
            <Newspaper aria-hidden="true" className="size-4 shrink-0" /> Apply for admission
          </Link>
          <Link to="/staff" className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#526257] transition-colors hover:bg-white/80 hover:text-[#145b3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] dark:text-emerald-100/75 dark:hover:bg-emerald-900/60 dark:hover:text-white">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" /> Staff & admin sign in
          </Link>
        </div>

        <div className="mt-auto pt-10">
          <div className="rounded-xl border border-[#dce3d9] bg-white/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/50">
            <p className="text-xs font-bold">A school community in Lafia</p>
            <p className="mt-1.5 text-xs leading-5 text-[#68776b] dark:text-emerald-100/60">Learning, character and a sense of purpose for every student.</p>
            <Link to="/contact" className="mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-bold text-[#145b3a] hover:underline dark:text-school-gold">Get in touch <Mail aria-hidden="true" className="size-3.5" /></Link>
          </div>
          <p className="mt-4 px-1 text-[10px] text-[#738075] dark:text-emerald-100/45">© {currentYear} Hammadur Rahman Academy</p>
        </div>
      </div>
    </aside>
  );
}
