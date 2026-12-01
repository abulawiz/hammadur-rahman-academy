import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, GraduationCap, Menu, Moon, Sun, X } from 'lucide-react';
import { SCHOOL_INFO } from '../data/schoolData';

interface SiteHeaderProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

const navigation = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'Academics', to: '/academics' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Campus life', to: '/campus' },
  { label: 'News', to: '/news' },
  { label: 'Contact', to: '/contact' },
];

export function SiteHeader({ isDarkMode, onToggleDarkMode }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce3d9] bg-[#fbfaf6]/95 text-[#183b2a] shadow-sm backdrop-blur-xl dark:border-emerald-900 dark:bg-[#092a1d]/95 dark:text-emerald-50">
      <div className="hidden border-b border-[#e5e8e1] bg-[#f3f2eb] dark:border-emerald-900 dark:bg-[#0b3323] sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-2 text-xs text-[#53665a] dark:text-emerald-100/75 sm:px-8">
          <span className="hidden max-w-[260px] truncate lg:block">{SCHOOL_INFO.location}</span>
          <div className="flex items-center gap-4">
            <a className="whitespace-nowrap transition-colors hover:text-[#145b3a] dark:hover:text-school-gold" href={`mailto:${SCHOOL_INFO.email}`}>{SCHOOL_INFO.email}</a>
            <a className="whitespace-nowrap transition-colors hover:text-[#145b3a] dark:hover:text-school-gold" href={`tel:${SCHOOL_INFO.phone}`}>{SCHOOL_INFO.phone}</a>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Link to="/" onClick={closeMenu} className="flex min-w-0 items-center gap-3" aria-label="Hammadur Rahman Academy home">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#145b3a] text-[#f2d574] shadow-sm">
            <GraduationCap aria-hidden="true" className="size-6" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-heading text-sm font-extrabold tracking-tight sm:text-base">Hammadur Rahman Academy</span>
            <span className="block text-[11px] text-[#6a786e] dark:text-emerald-100/60">Secondary School · Lafia</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `rounded-md px-2.5 py-2 text-[13px] font-semibold transition-colors ${isActive ? 'bg-[#e9efe8] text-[#145b3a] dark:bg-emerald-900/60 dark:text-school-gold' : 'text-[#526257] hover:bg-[#f1f3ed] hover:text-[#145b3a] dark:text-emerald-100/75 dark:hover:bg-emerald-900/40 dark:hover:text-white'}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={onToggleDarkMode} className="grid size-10 place-items-center rounded-md border border-[#dce3d9] text-[#465b4c] transition-colors hover:bg-[#f1f3ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] dark:border-emerald-800 dark:text-emerald-100 dark:hover:bg-emerald-900/50" aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}>
            {isDarkMode ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
          </button>
          <Link to="/student-portal" className="hidden items-center gap-2 rounded-md border border-[#cbd9ce] px-3 py-2 text-xs font-bold text-[#145b3a] transition-colors hover:bg-[#eef3ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] dark:border-emerald-700 dark:text-emerald-50 dark:hover:bg-emerald-900/50 md:inline-flex">
            Student portal
          </Link>
          <Link to="/admissions/apply" className="hidden items-center gap-2 rounded-md bg-[#145b3a] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0f482d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bd982b] focus-visible:ring-offset-2 sm:inline-flex">
            Apply <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
          <button type="button" onClick={() => setMenuOpen((open) => !open)} className="grid size-10 place-items-center rounded-md border border-[#dce3d9] xl:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation">
            {menuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-navigation" className="border-t border-[#e5e8e1] bg-[#fbfaf6] px-4 pb-5 pt-2 dark:border-emerald-900 dark:bg-[#092a1d] xl:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={({ isActive }) => `rounded-md px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-[#e9efe8] text-[#145b3a] dark:bg-emerald-900/60 dark:text-school-gold' : 'text-[#526257] hover:bg-[#f1f3ed] dark:text-emerald-100/75 dark:hover:bg-emerald-900/40'}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#e5e8e1] pt-3 dark:border-emerald-900">
              <Link onClick={closeMenu} to="/student-portal" className="rounded-md border border-[#cbd9ce] px-3 py-2.5 text-center text-sm font-bold text-[#145b3a] dark:border-emerald-700 dark:text-emerald-50">Student portal</Link>
              <Link onClick={closeMenu} to="/admissions/apply" className="rounded-md bg-[#145b3a] px-3 py-2.5 text-center text-sm font-bold text-white">Start application</Link>
            </div>
          </nav>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{location.pathname === '/' ? 'Home page' : `${navigation.find((item) => item.to === location.pathname)?.label ?? 'School'} page`}</span>
    </header>
  );
}
