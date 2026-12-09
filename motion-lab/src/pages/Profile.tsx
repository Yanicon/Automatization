/* ============================================================
   Motion Lab — профиль пользователя
   ============================================================ */

import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useProgress } from '../progress/ProgressContext';
import { validateEmail, validateName } from '../auth/adapters/localAuth';
import { authAdapter } from '../auth/adapters/localAuth';
import { Badge, Button, Card, Field } from '../components/ui/Kit';
import { useToast } from '../components/ui/Toast';
import { Modal } from '../components/ui/Kit';

export function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const { progress, resetProgress } = useProgress();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<{ name?: string | null; email?: string | null }>({});
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  if (!user) return null;

  const initials = user.name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');
  const completed = Object.values(progress.completedLessons).filter(Boolean).length;
  const tasks = Object.values(progress.tasks).filter((t) => t.done).length;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    setErrors({ name: nameErr, email: emailErr });
    if (nameErr || emailErr) return;
    setSaving(true);
    try {
      await updateProfile({ name, email });
      toast('Профиль сохранён', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось сохранить профиль', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    resetProgress();
    setConfirmReset(false);
    toast('Прогресс сброшен', 'info');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <section className="container" style={{ padding: 'var(--sp-7) var(--sp-4) var(--sp-8)', maxWidth: 760 }}>
      <h1 style={{ fontSize: 'var(--fs-h1)', marginBottom: 'var(--sp-5)' }}>Профиль</h1>

      <Card padLg>
        <div className="profile-row">
          <span className="avatar" style={{ width: 64, height: 64, fontSize: '1.3rem' }}>{initials}</span>
          <div className="stack gap-1">
            <b style={{ fontSize: '1.15rem' }}>{user.name}</b>
            <span className="small muted">{user.email}</span>
            <span className="micro muted">
              С аккаунта с {new Date(user.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 'var(--sp-5)' }}>
          <Badge tone="accent">{completed}/30 уроков завершено</Badge>
          <Badge tone="success">{tasks}/30 заданий выполнено</Badge>
        </div>

        <form className="stack gap-4" onSubmit={save} style={{ maxWidth: 420 }}>
          <h3 style={{ fontSize: 'var(--fs-h3)' }}>Данные профиля</h3>
          <Field
            label="Имя"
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
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: null }));
            }}
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button type="submit" loading={saving}>Сохранить</Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setName(user.name);
                setEmail(user.email);
                setErrors({});
              }}
            >
              Отменить
            </Button>
          </div>
        </form>
      </Card>

      <Card padLg style={{ marginTop: 'var(--sp-5)' }}>
        <h3 style={{ fontSize: 'var(--fs-h3)', marginBottom: 8 }}>Хранение данных</h3>
        <p className="small muted" style={{ marginBottom: 12 }}>
          Режим: <b style={{ color: 'var(--warning)' }}>демо, локальное хранение</b>. Профиль и прогресс хранятся
          в этом браузере ({authAdapter.mode === 'demo-local' ? 'localStorage' : 'Supabase'}), привязаны к устройству
          и не передаются на сервер. Пароли сохраняются только в виде хэша — это не серверная безопасность.
          Для продакшена проект готов к подключению Supabase Auth (см. README и supabase/).
        </p>
        <p className="small muted" style={{ marginBottom: 'var(--sp-4)' }}>
          Прогресс обновлён: {new Date(progress.updatedAt).toLocaleString('ru-RU')}.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => setConfirmLogout(true)}>Выйти из аккаунта</Button>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>Сбросить прогресс</Button>
        </div>
      </Card>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Сбросить прогресс?">
        <p className="small muted" style={{ marginBottom: 18 }}>
          Все отмеченные уроки ({completed}) и выполненные задания ({tasks}) будут удалены безвозвратно.
          Аккаунт останется.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>Отмена</Button>
          <Button variant="danger" onClick={handleReset}>Сбросить</Button>
        </div>
      </Modal>

      <Modal open={confirmLogout} onClose={() => setConfirmLogout(false)} title="Выйти из аккаунта?">
        <p className="small muted" style={{ marginBottom: 18 }}>
          Прогресс сохранён и будет ждать вас при следующем входе на этом устройстве.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Button variant="ghost" onClick={() => setConfirmLogout(false)}>Остаться</Button>
          <Button onClick={handleLogout}>Выйти</Button>
        </div>
      </Modal>
    </section>
  );
}
