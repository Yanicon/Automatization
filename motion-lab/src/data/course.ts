/* ============================================================
   Motion Lab — сборка курса: 6 тем × 5 уроков = 30 уроков
   ============================================================ */

import type { Lesson, Topic, TopicId } from '../types/course';
import { TOPICS } from './topics';
import { THEME1_LESSONS } from './lessons/theme1';
import { THEME2_LESSONS } from './lessons/theme2';
import { THEME3_LESSONS } from './lessons/theme3';
import { THEME4_LESSONS } from './lessons/theme4';
import { THEME5_LESSONS } from './lessons/theme5';
import { THEME6_LESSONS } from './lessons/theme6';

export const ALL_LESSONS: Lesson[] = [
  ...THEME1_LESSONS,
  ...THEME2_LESSONS,
  ...THEME3_LESSONS,
  ...THEME4_LESSONS,
  ...THEME5_LESSONS,
  ...THEME6_LESSONS,
];

export const lessonsByTopic = (topicId: TopicId): Lesson[] => ALL_LESSONS.filter((l) => l.topicId === topicId);

export const getLesson = (id: string): Lesson | undefined => ALL_LESSONS.find((l) => l.id === id);

export function lessonNeighbors(lesson: Lesson): { prev: Lesson | null; next: Lesson | null } {
  const i = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  return {
    prev: i > 0 ? ALL_LESSONS[i - 1] : null,
    next: i >= 0 && i < ALL_LESSONS.length - 1 ? ALL_LESSONS[i + 1] : null,
  };
}

export const topicOf = (topicId: TopicId): Topic => TOPICS.find((t) => t.id === topicId) as Topic;

/** Полное число уроков курса — для проверки целостности */
export const COURSE_TOTAL = ALL_LESSONS.length;
