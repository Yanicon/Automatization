import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProgressProvider } from './progress/ProgressContext';
import { ToastProvider } from './components/ui/Toast';
import { AppShell } from './components/layout/AppShell';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Recover } from './pages/Recover';
import { Dashboard } from './pages/Dashboard';
import { Catalog } from './pages/Catalog';
import { TopicPage } from './pages/TopicPage';
import { LessonPage } from './pages/LessonPage';
import { ProgressPage } from './pages/ProgressPage';
import { Library } from './pages/Library';
import { Playground } from './pages/Playground';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

/** Защита маршрутов: без сессии — на экран входа */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, initializing } = useAuth();
  const location = useLocation();
  if (initializing) {
    return (
      <div className="container" style={{ padding: '96px 0', textAlign: 'center' }} aria-busy="true">
        <span className="skeleton" style={{ width: 220, height: 24, display: 'inline-block' }} />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

/** Публичные маршруты: залогиненного отправляем на главную */
function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, initializing } = useAuth();
  if (initializing) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProgressProvider>
          <ToastProvider>
            <ScrollToTop />
            <AppShell>
              <Routes>
                <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
                <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
                <Route path="/recover" element={<PublicOnly><Recover /></PublicOnly>} />

                <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
                <Route path="/learn" element={<RequireAuth><Catalog /></RequireAuth>} />
                <Route path="/learn/:topicId" element={<RequireAuth><TopicPage /></RequireAuth>} />
                <Route path="/lesson/:lessonId" element={<RequireAuth><LessonPage /></RequireAuth>} />
                <Route path="/progress" element={<RequireAuth><ProgressPage /></RequireAuth>} />
                <Route path="/library" element={<RequireAuth><Library /></RequireAuth>} />
                <Route path="/playground" element={<RequireAuth><Playground /></RequireAuth>} />
                <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppShell>
          </ToastProvider>
        </ProgressProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
