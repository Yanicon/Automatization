/* ============================================================
   Motion Lab — каркас приложения: навигация, мобильное меню, футер
   ============================================================ */

import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { useToast } from '../ui/Toast';

export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg-main" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5E5CE6" />
          <stop offset="1" stopColor="#64D2FF" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#lg-main)" />
      <path
        d="M14 44 L14 22 L24 36 L34 22 L34 44"
        stroke="#fff"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="26" r="5" fill="#fff">
        <animate attributeName="cy" values="26;44;26" dur="1.6s" repeatCount="indefinite" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1" />
      </circle>
    </svg>
  );
}

const NAV_ITEMS = [
  { to: '/learn', label: 'Обучение' },
  { to: '/progress', label: 'Мой прогресс' },
  { to: '/library', label: 'Библиотека' },
  { to: '/profile', label: 'Профиль' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    toast('Вы вышли из аккаунта', 'info');
  };

  const initials = user
    ? user.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('')
    : '?';

  return (
    <>
      <header className="nav">
        <div className="container nav-inner">
          <Link to="/" className="nav-logo" aria-label="Motion Lab — на главную">
            <LogoMark />
            <span>Motion&nbsp;Lab</span>
          </Link>

          <nav className="nav-links" aria-label="Основная навигация">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-user">
            {user && (
              <>
                <span className="nav-username small muted">{user.name}</span>
                <Link to="/profile" aria-label={`Профиль: ${user.name}`}>
                  <span className="avatar" aria-hidden="true">{initials}</span>
                </Link>
              </>
            )}
            <button
              ref={burgerRef}
              type="button"
              className="nav-burger"
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span style={{ transform: menuOpen ? 'translateY(4px) rotate(45deg)' : undefined }} />
              <span style={{ opacity: menuOpen ? 0 : 1 }} />
              <span style={{ transform: menuOpen ? 'translateY(-4px) rotate(-45deg)' : undefined }} />
            </button>
          </div>

          {menuOpen && (
            <nav className="nav-mobile" aria-label="Мобильная навигация">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
                  style={{ padding: '12px 16px', fontSize: '1rem' }}
                >
                  {item.label}
                </NavLink>
              ))}
              {user && (
                <button
                  type="button"
                  className="nav-link"
                  style={{ textAlign: 'left', border: 'none', background: 'transparent', width: '100%' }}
                  onClick={handleLogout}
                >
                  Выйти
                </button>
              )}
            </nav>
          )}
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>Motion Lab — интерактивная платформа по анимации в интерфейсах</span>
          <span>6 тем · 30 уроков · лаборатория кривых</span>
        </div>
      </footer>
    </>
  );
}
