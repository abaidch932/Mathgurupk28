import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SocialFloatingBar } from './components/SocialFloatingBar';
import { AuthProvider } from './context/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ChapterPage } from './pages/ChapterPage';
import { ClassPage } from './pages/ClassPage';
import { ContactPage } from './pages/ContactPage';
import { ExercisePage } from './pages/ExercisePage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { SmartSyllabusPage } from './pages/SmartSyllabusPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-navy">
      <Header />
      <SocialFloatingBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/class/:slug" element={<ClassPage />} />
              <Route path="/class/:slug/chapter/:chapterId" element={<ChapterPage />} />
              <Route path="/exercise/:exerciseId" element={<ExercisePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/smart-syllabus" element={<SmartSyllabusPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* Separate Secure Admin Routes (No Public Header/Footer) */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
