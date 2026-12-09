# Supabase для Motion Lab

Платформа готова к переходу с демо-режима (localStorage) на Supabase Auth + базу данных.

## Шаги подключения

1. **Создайте проект** на https://supabase.com (Free tier достаточно).
2. **Выполните миграцию**: откройте SQL Editor проекта и выполните
   `supabase/migrations/001_init.sql`. Он создаёт:
   - таблицу `profiles` (id ↔ auth.users, name, email);
   - таблицу `progress` (завершённые уроки, задания, чек-листы, последний урок — в jsonb);
   - триггер автосоздания профиля и пустого прогресса при регистрации;
   - Row Level Security с политиками «читать и писать только свои строки».
   Пароли в приложении не хранятся — их обрабатывает Supabase Auth (хэширование bcrypt на сервере).
3. **Переменные окружения**: скопируйте `.env.example` в `.env` и заполните:
   - `VITE_SUPABASE_URL` — Project URL (Settings → API);
   - `VITE_SUPABASE_ANON_KEY` — anon public key (Settings → API).
   Файл `.env` не коммитится (добавьте в `.gitignore`).
4. **Установите клиент**:
   ```bash
   npm install @supabase/supabase-js
   ```
5. **Реализуйте адаптеры** (интерфейсы уже объявлены в коде):
   - `SupabaseAuthAdapter implements AuthAdapter` (см. `src/auth/adapters/localAuth.ts`):
     - `register` → `supabase.auth.signUp({ email, password, options: { data: { name } } })`;
     - `login` → `supabase.auth.signInWithPassword({ email, password })`;
     - `logout` → `supabase.auth.signOut()`;
     - `getSession` → `supabase.auth.getSession()` (сессия восстанавливается автоматически);
     - `requestPasswordReset` → `supabase.auth.resetPasswordForEmail(email)` (письмо уходит через Supabase);
     - `resetPassword` → `supabase.auth.updateUser({ password })`;
     - `updateProfile` → update в таблице `profiles`.
   - `SupabaseProgressAdapter implements ProgressAdapter` (см. `src/progress/adapters/localProgress.ts`):
     - `load(userId)` → `select` из `progress` по `user_id`;
     - `save(userId, progress)` → upsert одной строки jsonb.
6. **Подмените экспорты**: в `src/auth/adapters/localAuth.ts` и
   `src/progress/adapters/localProgress.ts` экспортируйте новые адаптеры
   (или добавьте выбор по `import.meta.env.VITE_SUPABASE_URL`).
7. **Хостинг авторизации**: при желании включите Confirm email в
   Authentication → Providers → Email.

UI, страницы уроков, контекст прогресса и редактирование профиля менять не нужно —
они работают строго через интерфейсы адаптеров.

## Схема данных

| Таблица | Поля | Доступ |
|---|---|---|
| profiles | id, name, email, created_at | только владелец (RLS) |
| progress | user_id, completed_lessons jsonb, tasks jsonb, last_lesson_id, updated_at | только владелец (RLS) |

Формат jsonb-полей совпадает с типами `UserProgress` из `src/types/course.ts`,
поэтому миграция данных из демо-режима при желании выполняется простым копированием объекта.
