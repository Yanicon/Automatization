/* ============================================================
   Motion Lab — общий каркас экранов авторизации
   ============================================================ */

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogoMark } from '../components/layout/AppShell';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="auth-wrap">
      <div className="auth-card card card-pad-lg">
        <div className="stack gap-3" style={{ alignItems: 'center', textAlign: 'center', marginBottom: 'var(--sp-5)' }}>
          <LogoMark size={44} />
          <h1 style={{ fontSize: 'var(--fs-h2)' }}>{title}</h1>
          <p className="small muted" style={{ maxWidth: 340 }}>{subtitle}</p>
        </div>
        {children}
        <div className="small" style={{ textAlign: 'center', marginTop: 'var(--sp-5)', color: 'var(--text-secondary)' }}>
          {footer}
        </div>
      </div>

      <div className="auth-demo-note" role="note">
        <b>Демонстрационный режим.</b> Аккаунты и прогресс хранятся локально в вашем браузере: пароли
        сохраняются только в виде хэша, но режим не обеспечивает серверную безопасность. Для продакшена
        подключите Supabase Auth (см. README).
      </div>

      <Link to="/" className="micro muted" style={{ textAlign: 'center', marginTop: 16 }}>
        Вернуться на главную
      </Link>
    </div>
  );
}
