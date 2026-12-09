/* ============================================================
   Motion Lab — восстановление пароля.
   В демо-режиме письмо не отправляется: одноразовый код показывается
   прямо на экране (об этом честно сообщается пользователю).
   ============================================================ */

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAdapter, validateEmail, validatePassword } from '../auth/adapters/localAuth';
import { Button, Field } from '../components/ui/Kit';
import { AuthShell } from './AuthShell';

type Step = 'email' | 'code' | 'done';

export function Recover() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [shownCode, setShownCode] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string | null; code?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submitEmail = async (e: FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    setErrors({ email: emailErr });
    if (emailErr) return;
    setLoading(true);
    setFormError(null);
    try {
      const resetCode = await authAdapter.requestPasswordReset(email);
      setShownCode(resetCode);
      setStep('code');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e: FormEvent) => {
    e.preventDefault();
    const codeErr = code.trim() ? null : 'Введите код из экрана';
    const passErr = validatePassword(password);
    setErrors({ code: codeErr, password: passErr });
    if (codeErr || passErr) return;
    setLoading(true);
    setFormError(null);
    try {
      await authAdapter.resetPassword(code, password);
      setStep('done');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Восстановление пароля"
      subtitle="В демо-режиме письмо не отправляется — код сброса показывается здесь же"
      footer={
        <>
          Вспомнили пароль? <Link to="/login">Войти</Link>
        </>
      }
    >
      {step === 'email' && (
        <form className="auth-form" onSubmit={submitEmail} noValidate>
          {formError && <div className="auth-error" role="alert">{formError}</div>}
          <Field
            label="Почта аккаунта"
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
          <Button type="submit" size="lg" loading={loading}>
            {loading ? 'Проверяем…' : 'Получить код сброса'}
          </Button>
        </form>
      )}

      {step === 'code' && (
        <form className="auth-form" onSubmit={submitReset} noValidate>
          <div className="auth-success">
            Демо-режим: код сброса не отправляется по почте. Ваш одноразовый код —{' '}
            <b style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '0.06em' }}>{shownCode}</b>
            <span className="muted" style={{ display: 'block', marginTop: 4 }}>
              Код действует 15 минут. В продакшене он приходит письмом.
            </span>
          </div>
          {formError && <div className="auth-error" role="alert">{formError}</div>}
          <Field
            label="Код сброса"
            type="text"
            inputMode="numeric"
            placeholder="6 цифр"
            value={code}
            error={errors.code}
            onChange={(e) => {
              setCode(e.target.value);
              if (errors.code) setErrors((p) => ({ ...p, code: null }));
            }}
          />
          <Field
            label="Новый пароль"
            type="password"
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
            {loading ? 'Сохраняем…' : 'Сменить пароль'}
          </Button>
        </form>
      )}

      {step === 'done' && (
        <div className="stack gap-4">
          <div className="auth-success">
            Пароль изменён. Теперь можно войти с новым паролем.
          </div>
          <Button size="lg" onClick={() => navigate('/login')}>
            Перейти к входу
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
