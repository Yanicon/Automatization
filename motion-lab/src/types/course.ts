/* ============================================================
   Motion Lab — типы курса
   ============================================================ */

export type TopicId = 'basics' | 'curves' | 'buttons' | 'icons' | 'blocks' | 'transitions';

export type LessonStatus = 'not-started' | 'in-progress' | 'completed';

export interface MotionSpec {
  label: string;
  value: string;
  note?: string;
}

export interface LessonTask {
  /** Конкретный результат, который нужно сделать */
  goal: string;
  /** Исходные условия и ограничения */
  conditions: string[];
  /** Критерии самопроверки (2–4) */
  criteria: string[];
  /** Подсказка */
  hint: string;
  /** Пример решения / эталонный вариант */
  example: string;
  /** Чек-лист самопроверки (3 пункта) */
  checklist: [string, string, string];
}

export interface LessonComparison {
  bad: { title: string; text: string };
  good: { title: string; text: string };
}

export interface Lesson {
  id: string;
  topicId: TopicId;
  /** Номер внутри темы: 1..5 */
  index: number;
  /** Сквозной номер: 1..30 */
  globalNumber: number;
  title: string;
  /** Краткая цель обучения */
  goal: string;
  /** Идентификатор демо-компонента в реестре demos/registry.ts */
  demoId: string;
  /** «Что происходит» — абзацы */
  whatHappens: string[];
  /** «Почему это работает» — абзацы */
  whyItWorks: string[];
  /** Параметры движения эталонного примера */
  specs: MotionSpec[];
  /** Сравнение хорошего и плохого варианта (когда полезно) */
  comparison?: LessonComparison;
  task: LessonTask;
}

export type TopicPreviewKind = 'ball' | 'curve' | 'button' | 'icon' | 'blocks' | 'screens';

export interface Topic {
  id: TopicId;
  title: string;
  short: string;
  description: string;
  preview: TopicPreviewKind;
  gradient: string;
}

/* ---------- Прогресс ---------- */

export interface LessonProgress {
  completed: boolean;
  lastVisitedAt?: number;
}

export interface TaskProgress {
  done: boolean;
  checklist: boolean[];
  completedAt?: number;
}

export interface UserProgress {
  completedLessons: Record<string, boolean>;
  tasks: Record<string, TaskProgress>;
  lastLessonId: string | null;
  updatedAt: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  createdAt: number;
}

export const emptyProgress = (): UserProgress => ({
  completedLessons: {},
  tasks: {},
  lastLessonId: null,
  updatedAt: Date.now(),
});
