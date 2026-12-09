-- ============================================================
-- Motion Lab — схема Supabase: профили и прогресс
-- Выполните этот файл в SQL Editor проекта Supabase.
-- ============================================================

-- Профиль пользователя (расширяет auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

-- Прогресс обучения: завершённые уроки, задания, чек-листы, последний урок
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  completed_lessons jsonb not null default '{}'::jsonb,
  tasks jsonb not null default '{}'::jsonb,
  last_lesson_id text,
  updated_at timestamptz not null default now()
);

-- Автоматическое создание профиля при регистрации
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, '')
  );
  insert into public.progress (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security: пользователь читает и меняет только свои данные
alter table public.profiles enable row level security;
alter table public.progress enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own" on public.progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Индексы (на всякий случай для будущих аналитических запросов)
create index if not exists progress_updated_at_idx on public.progress (updated_at desc);
