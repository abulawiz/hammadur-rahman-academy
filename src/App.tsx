import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { AdminSection } from './components/AdminSection';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { SiteSidebar } from './components/SiteSidebar';
import { api } from './services/api';
import { isPasswordSetupLink, supabase } from './services/supabase';
import { PasswordSetupPage } from './pages/PasswordSetupPage';
import { HomePage } from './pages/HomePage';
import { FeesPage } from './pages/FeesPage';
import { AboutPage, AcademicsPage, AdmissionsPage, CampusPage, ContactPage, NewsPage, NotFoundPage } from './pages/SchoolPages';
import { AdmissionApplicationPage, StudentResultsPage } from './pages/PortalPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const titles: Record<string, string> = {
      '/': 'Hammadur Rahman Academy | Lafia',
      '/about': 'About the School | Hammadur Rahman Academy',
      '/academics': 'Academics | Hammadur Rahman Academy',
      '/admissions': 'Admissions | Hammadur Rahman Academy',
      '/admissions/apply': 'Admission Application | Hammadur Rahman Academy',
      '/campus': 'Campus Life | Hammadur Rahman Academy',
      '/news': 'News & Calendar | Hammadur Rahman Academy',
      '/contact': 'Contact | Hammadur Rahman Academy',
      '/fees': 'School Fees | Hammadur Rahman Academy',
      '/student-portal': 'Student Results Portal | Hammadur Rahman Academy',
      '/staff': 'Staff Portal | Hammadur Rahman Academy',
    };
    document.title = titles[pathname] ?? 'Hammadur Rahman Academy | Lafia';
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = pathname === '/student-portal'
      ? 'Access student term results using the admission number and result PIN issued by Hammadur Rahman Academy.'
      : pathname.startsWith('/admissions')
        ? 'Learn about admissions and submit an online application to Hammadur Rahman Academy in Lafia.'
        : 'Explore Hammadur Rahman Academy Secondary School in Lafia, Nasarawa State.';
  }, [pathname]);
  return null;
}

function AppRoutes({ isDarkMode, onToggleDarkMode }: { isDarkMode: boolean; onToggleDarkMode: () => void }) {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const isStandalonePortal = location.pathname === '/student-portal' || location.pathname === '/admissions/apply';

  if (isPasswordSetupLink || location.pathname === '/auth/callback') return <PasswordSetupPage />;

  return (
    <>
      <ScrollToTop />
      <RouteMetadata />
      <div className="flex min-h-screen">
        <main className="min-w-0 flex-1">
          {!isStandalonePortal && <SiteHeader isDarkMode={isDarkMode} onToggleDarkMode={onToggleDarkMode} isSidebarOpen={isSidebarOpen} onToggleSidebar={() => setIsSidebarOpen((open) => !open)} />}
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/academics" element={<AcademicsPage />} />
            <Route path="/admissions" element={<AdmissionsPage />} />
            <Route path="/admissions/apply" element={<AdmissionApplicationPage />} />
            <Route path="/campus" element={<CampusPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/fees" element={<FeesPage />} />
            <Route path="/student-portal" element={<StudentResultsPage />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          {!isStandalonePortal && <SiteFooter />}
        </main>
        {!isStandalonePortal && <SiteSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />}
      </div>
    </>
  );
}

function StaffPage() {
  const [adminUser, setAdminUser] = useState<any>(null);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const restoreStaffSession = () => {
      void api.getAdminSession().then((user) => {
        if (active) setAdminUser(user);
      }).catch(() => {
        if (active) setAdminUser(null);
      });
    };
    restoreStaffSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAdminUser(null);
        return;
      }
      window.setTimeout(restoreStaffSession, 0);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = () => {
    setAdminUser(null);
    void api.adminLogout();
  };

  return (
    <>
      <AdminSection adminUser={adminUser} onLogin={setAdminUser} onLogout={handleLogout} onOpenDashboard={() => setIsDashboardOpen(true)} />
      <AdminDashboardModal isOpen={isDashboardOpen} onClose={() => setIsDashboardOpen(false)} currentUser={adminUser} onLogoutUser={handleLogout} onLoginUser={setAdminUser} />
    </>
  );
}

export function App() {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const savedTheme = localStorage.getItem('hra_theme');
    return savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    localStorage.setItem('hra_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#fbfaf6] text-[#173b2b] selection:bg-school-gold selection:text-emerald-950 dark:bg-[#0b2419] dark:text-emerald-50">
        <AppRoutes isDarkMode={isDarkMode} onToggleDarkMode={() => setIsDarkMode((dark) => !dark)} />
      </div>
    </BrowserRouter>
  );
}

export default App;
