/* ============================================================
   Motion Lab — экран входа
   ============================================================ */

import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { validateEmail } from '../auth/adapters/localAuth';
import { Button, Field } from '../components/ui/Kit';
import { useToast } from '../components/ui/Toast';
import { AuthShell } from './AuthShell';

export function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    const passErr = password ? null : 'Введите пароль';
    setErrors({ email: emailErr, password: passErr });
    if (emailErr || passErr) return;

    setLoading(true);
    setFormError(null);
    try {
      await login(email, password);
      toast('С возвращением в Motion Lab', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = async () => {
    setDemoLoading(true);
    setFormError(null);
    try {
      // Демо-аккаунт создаётся при первом входе и переиспользуется.
      // Важно: вход выполняем через контекст, чтобы обновилось состояние пользователя
      try {
        await login('demo@motionlab.local', 'demo123');
      } catch {
        await register('Демо-дизайнер', 'demo@motionlab.local', 'demo123');
      }
      toast('Вы вошли как демо-пользователь', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <AuthShell
      title="Вход в Motion Lab"
      subtitle="Продолжите изучение анимации: ваш прогресс сохранён"
      footer={
        <>
          Ещё нет аккаунта? <Link to="/register">Создайте его</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && <div className="auth-error" role="alert">{formError}</div>}
        <Field
          label="Почта"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((p) => ({ ...p, email: null }));
          }}
        />
        <Field
          label="Пароль"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Ваш пароль"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((p) => ({ ...p, password: null }));
          }}
        />
        <Button type="submit" size="lg" loading={loading}>
          {loading ? 'Входим…' : 'Войти'}
        </Button>
        <div style={{ textAlign: 'center' }}>
          <Link to="/recover" className="small">Забыли пароль?</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0' }} aria-hidden="true">
          <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span className="micro muted">или</span>
          <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>
        <Button type="button" variant="secondary" onClick={loginDemo} loading={demoLoading}>
          Войти как демо-пользователь
        </Button>
      </form>
    </AuthShell>
  );
}
