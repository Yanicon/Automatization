/* ============================================================
   Motion Lab — экран регистрации
   ============================================================ */

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { validateEmail, validateName, validatePassword } from '../auth/adapters/localAuth';
import { Button, Field } from '../components/ui/Kit';
import { useToast } from '../components/ui/Toast';
import { AuthShell } from './AuthShell';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string | null; email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    setErrors({ name: nameErr, email: emailErr, password: passErr });
    if (nameErr || emailErr || passErr) return;

    setLoading(true);
    setFormError(null);
    try {
      await register(name, email, password);
      toast('Аккаунт создан — добро пожаловать!', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось создать аккаунт');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Регистрация"
      subtitle="Создайте аккаунт, чтобы сохранять прогресс между посещениями"
      footer={
        <>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError && <div className="auth-error" role="alert">{formError}</div>}
        <Field
          label="Имя"
          type="text"
          name="name"
          autoComplete="name"
          placeholder="Как к вам обращаться"
          value={name}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((p) => ({ ...p, name: null }));
          }}
        />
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
          autoComplete="new-password"
          placeholder="Минимум 6 символов"
          hint="Минимум 6 символов"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((p) => ({ ...p, password: null }));
          }}
        />
        <Button type="submit" size="lg" loading={loading}>
          {loading ? 'Создаём аккаунт…' : 'Создать аккаунт'}
        </Button>
        <p className="micro muted" style={{ textAlign: 'center' }}>
          Регистрируясь, вы понимаете, что это демонстрационный режим: данные хранятся локально в браузере.
        </p>
      </form>
    </AuthShell>
  );
}
