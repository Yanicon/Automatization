/* ============================================================
   Motion Lab — адаптер хранения прогресса (ДЕМО-РЕЖИМ).

   Прогресс привязан к пользователю и хранится локально в
   браузере. Слой изолирован за интерфейсом ProgressAdapter,
   чтобы позже заменить его на Supabase без изменения UI.
   ============================================================ */

import { LS_PROGRESS_PREFIX } from '../../auth/adapters/localAuth';
import { emptyProgress, type AppUser, type UserProgress } from '../../types/course';

export interface ProgressAdapter {
  readonly mode: 'demo-local' | 'supabase';
  load(userId: string): Promise<UserProgress>;
  save(userId: string, progress: UserProgress): Promise<void>;
  clear(userId: string): Promise<void>;
}

class LocalProgressAdapter implements ProgressAdapter {
  readonly mode = 'demo-local' as const;
  private cache = new Map<string, UserProgress>();

  async load(userId: string): Promise<UserProgress> {
    const cached = this.cache.get(userId);
    if (cached) return cached;
    try {
      const raw = localStorage.getItem(LS_PROGRESS_PREFIX + userId);
      if (!raw) return emptyProgress();
      const parsed = JSON.parse(raw) as UserProgress;
      const merged: UserProgress = { ...emptyProgress(), ...parsed };
      this.cache.set(userId, merged);
      return merged;
    } catch {
      return emptyProgress();
    }
  }

  async save(userId: string, progress: UserProgress): Promise<void> {
    const stamped: UserProgress = { ...progress, updatedAt: Date.now() };
    this.cache.set(userId, stamped);
    localStorage.setItem(LS_PROGRESS_PREFIX + userId, JSON.stringify(stamped));
  }

  async clear(userId: string): Promise<void> {
    this.cache.delete(userId);
    localStorage.removeItem(LS_PROGRESS_PREFIX + userId);
  }
}

export const progressAdapter: ProgressAdapter = new LocalProgressAdapter();

/* ---------- Вычисление статусов ---------- */

import type { Lesson } from '../../types/course';

export function lessonStatus(lesson: Lesson, progress: UserProgress): 'not-started' | 'in-progress' | 'completed' {
  if (progress.completedLessons[lesson.id]) return 'completed';
  if (progress.tasks[lesson.id] && Object.values(progress.tasks[lesson.id].checklist).some(Boolean)) return 'in-progress';
  if (progress.lastLessonId === lesson.id) return 'in-progress';
  return 'not-started';
}

export function topicProgress(lessons: Lesson[], progress: UserProgress): { done: number; total: number } {
  const total = lessons.length;
  const done = lessons.filter((l) => progress.completedLessons[l.id]).length;
  return { done, total };
}

export function overallProgress(lessons: Lesson[], progress: UserProgress): { done: number; total: number; percent: number } {
  const total = lessons.length;
  const done = lessons.filter((l) => progress.completedLessons[l.id]).length;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export function nextIncompleteTask(lessons: Lesson[], progress: UserProgress): Lesson | null {
  return lessons.find((l) => !progress.tasks[l.id]?.done) ?? null;
}

export function lastOpenedLesson(lessons: Lesson[], progress: UserProgress): Lesson | null {
  if (!progress.lastLessonId) return null;
  return lessons.find((l) => l.id === progress.lastLessonId) ?? null;
}

export function nextLessonToContinue(lessons: Lesson[], progress: UserProgress): Lesson | null {
  const last = lastOpenedLesson(lessons, progress);
  if (last && !progress.completedLessons[last.id]) return last;
  const firstIncomplete = lessons.find((l) => !progress.completedLessons[l.id]);
  if (firstIncomplete) return firstIncomplete;
  return lessons[0] ?? null;
}

export type { AppUser };
