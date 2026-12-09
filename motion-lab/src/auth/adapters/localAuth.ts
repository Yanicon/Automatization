/* ============================================================
   Motion Lab — адаптер авторизации.

   ВАЖНО: текущая реализация — ДЕМО-РЕЖИМ.
   Данные пользователей хранятся локально в браузере (localStorage):
   пароль никогда не сохраняется в открытом виде — хранится только
   SHA-256 хэш с индивидуальной «солью». Но это НЕ серверная
   безопасность: любой, кто имеет доступ к устройству, может
   изменить или удалить эти данные. Режим создан для локальной
   демонстрации и разработки.

   Для продакшена подключите Supabase Auth (см. supabase/README.md
   и .env.example) и реализуйте интерфейс AuthAdapter ниже.
   ============================================================ */

import type { AppUser } from '../../types/course';

export interface AuthAdapter {
  register(name: string, email: string, password: string): Promise<AppUser>;
  login(email: string, password: string): Promise<AppUser>;
  logout(): Promise<void>;
  getSession(): Promise<AppUser | null>;
  /** Возвращает одноразовый код сброса (в демо-режиме показывается на экране) */
  requestPasswordReset(email: string): Promise<string>;
  resetPassword(code: string, newPassword: string): Promise<void>;
  updateProfile(userId: string, patch: { name?: string; email?: string }): Promise<AppUser>;
  /** Режим хранения: для честного информирования пользователя */
  readonly mode: 'demo-local' | 'supabase';
}

/* ---------- Ключи localStorage ---------- */

export const LS_USERS = 'motionlab.demo.users.v1';
export const LS_SESSION = 'motionlab.demo.session.v1';
export const LS_RESETS = 'motionlab.demo.resets.v1';
export const LS_PROGRESS_PREFIX = 'motionlab.demo.progress.v1.';

interface StoredUser extends AppUser {
  salt: string;
  hash: string;
}

interface Session {
  userId: string;
  token: string;
  createdAt: number;
}

/* ---------- Утилиты ---------- */

const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `u-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

async function hashPassword(salt: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

/* ---------- Демо-адаптер (localStorage) ---------- */

class LocalAuthAdapter implements AuthAdapter {
  readonly mode = 'demo-local' as const;

  private users(): StoredUser[] {
    return readJson<StoredUser[]>(LS_USERS, []);
  }

  private saveUsers(users: StoredUser[]): void {
    writeJson(LS_USERS, users);
  }

  private toPublic(u: StoredUser): AppUser {
    return { id: u.id, name: u.name, email: u.email, createdAt: u.createdAt };
  }

  async register(name: string, email: string, password: string): Promise<AppUser> {
    await new Promise((r) => setTimeout(r, 450)); // имитация сетевой задержки
    const emailN = normalizeEmail(email);
    const users = this.users();
    if (users.some((u) => u.email === emailN)) {
      throw new Error('Пользователь с такой почтой уже зарегистрирован');
    }
    const salt = uid();
    const user: StoredUser = {
      id: uid(),
      name: name.trim(),
      email: emailN,
      createdAt: Date.now(),
      salt,
      hash: await hashPassword(salt, password),
    };
    users.push(user);
    this.saveUsers(users);
    this.startSession(user.id);
    return this.toPublic(user);
  }

  async login(email: string, password: string): Promise<AppUser> {
    await new Promise((r) => setTimeout(r, 450));
    const emailN = normalizeEmail(email);
    const user = this.users().find((u) => u.email === emailN);
    if (!user) throw new Error('Аккаунт с такой почтой не найден');
    const hash = await hashPassword(user.salt, password);
    if (hash !== user.hash) throw new Error('Неверный пароль. Попробуйте ещё раз');
    this.startSession(user.id);
    return this.toPublic(user);
  }

  async logout(): Promise<void> {
    localStorage.removeItem(LS_SESSION);
  }

  async getSession(): Promise<AppUser | null> {
    const session = readJson<Session | null>(LS_SESSION, null);
    if (!session) return null;
    const user = this.users().find((u) => u.id === session.userId);
    return user ? this.toPublic(user) : null;
  }

  async requestPasswordReset(email: string): Promise<string> {
    await new Promise((r) => setTimeout(r, 400));
    const emailN = normalizeEmail(email);
    const user = this.users().find((u) => u.email === emailN);
    if (!user) throw new Error('Аккаунт с такой почтой не найден');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const resets = readJson<Record<string, { code: string; expires: number }>>(LS_RESETS, {});
    resets[emailN] = { code, expires: Date.now() + 15 * 60_000 };
    writeJson(LS_RESETS, resets);
    // В демо-режиме письмо не отправляется: код показывается на экране
    return code;
  }

  async resetPassword(code: string, newPassword: string): Promise<void> {
    await new Promise((r) => setTimeout(r, 400));
    const resets = readJson<Record<string, { code: string; expires: number }>>(LS_RESETS, {});
    const entry = Object.entries(resets).find(([, v]) => v.code === code.trim());
    if (!entry || entry[1].expires < Date.now()) {
      throw new Error('Код недействителен или истёк');
    }
    const users = this.users();
    const user = users.find((u) => u.email === entry[0]);
    if (!user) throw new Error('Аккаунт не найден');
    user.salt = uid();
    user.hash = await hashPassword(user.salt, newPassword);
    this.saveUsers(users);
    delete resets[entry[0]];
    writeJson(LS_RESETS, resets);
  }

  async updateProfile(userId: string, patch: { name?: string; email?: string }): Promise<AppUser> {
    const users = this.users();
    const user = users.find((u) => u.id === userId);
    if (!user) throw new Error('Профиль не найден');
    if (patch.email !== undefined) {
      const emailN = normalizeEmail(patch.email);
      if (users.some((u) => u.email === emailN && u.id !== userId)) {
        throw new Error('Эта почта уже занята другим аккаунтом');
      }
      user.email = emailN;
    }
    if (patch.name !== undefined) user.name = patch.name.trim();
    this.saveUsers(users);
    return this.toPublic(user);
  }

  private startSession(userId: string): void {
    const session: Session = { userId, token: uid(), createdAt: Date.now() };
    writeJson(LS_SESSION, session);
  }
}

export const authAdapter: AuthAdapter = new LocalAuthAdapter();

/* ---------- Валидация (общая для UI) ---------- */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Укажите почту';
  if (!EMAIL_RE.test(email.trim())) return 'Похоже, в адресе ошибка: нужен формат имя@домен.ру';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Придумайте пароль';
  if (password.length < 6) return 'Пароль — минимум 6 символов';
  if (!/\d/.test(password) && !/[a-zA-Zа-яА-Я]/.test(password)) return 'Добавьте хотя бы одну букву или цифру';
  return null;
}

export function validateName(name: string): string | null {
  if (!name.trim()) return 'Укажите имя';
  if (name.trim().length < 2) return 'Имя — минимум 2 символа';
  return null;
}
