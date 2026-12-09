/* ============================================================
   Motion Lab — страница уроков (единственная страница курса).
   Приветствие + прогресс + вся программа: 6 тем × 5 уроков.
   Клик по уроку открывает его рядом с меню программы.
   ============================================================ */

import { motion } from 'framer-motion';
import type { Lesson } from '../types/course';
import { ALL_LESSONS, lessonsByTopic } from '../data/course';
import { TOPICS } from '../data/topics';
import { useProgress } from '../progress/ProgressContext';
import { nextLessonToContinue } from '../progress/adapters/localProgress';
import { useAuth } from '../auth/AuthContext';
import { TopicPreview } from '../components/TopicPreview';
import { Button } from '../components/ui/Kit';
import {
  fadeUp,
  hoverPress,
  springSoft,
  staggerChildren,
} from '../motion/presets';

interface CourseViewProps {
  onOpenLesson: (id: string) => void;
}

/** Строка одного урока в программе */
function LessonRow({
  lesson,
  index,
  onOpen,
}: {
  lesson: Lesson;
  index: number;
  onOpen: (id: string) => void;
}) {
  const { progress } = useProgress();
  const isDone = !!progress.completedLessons[lesson.id];
  const task = progress.tasks[lesson.id];
  const visited =
    progress.lastLessonId === lesson.id || !!task?.checklist?.some(Boolean) || !!task?.done;

  return (
    <motion.li variants={fadeUp}>
      <motion.button
        type="button"
        className={`lesson-row${isDone ? ' is-done' : ''}`}
        onClick={() => onOpen(lesson.id)}
        whileHover={{ x: 4 }}
        whileTap={hoverPress}
        transition={springSoft}
      >
        <span className="lesson-row-num" aria-hidden="true">
          {String(lesson.globalNumber).padStart(2, '0')}
        </span>
        <span className="lesson-row-main">
          <span className="lesson-row-title">{lesson.title}</span>
          <span className="lesson-row-goal">{lesson.goal}</span>
        </span>
        <span
          className={`row-dot${isDone ? ' is-done' : visited ? ' is-visited' : ''}`}
          aria-label={isDone ? 'Урок завершён' : visited ? 'Урок начат' : 'Урок не начат'}
        >
          {isDone && (
            <motion.svg
              viewBox="0 0 12 12"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24, mass: 0.9 }}
              aria-hidden="true"
            >
              <path
                d="M2.6 6.3 L5 8.7 L9.4 3.6"
                fill="none"
                stroke="#fff"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          )}
        </span>
        <span className="lesson-row-meta micro muted">урок {index + 1}/5</span>
      </motion.button>
    </motion.li>
  );
}

export function CourseView({ onOpenLesson }: CourseViewProps) {
  const { user } = useAuth();
  const { progress } = useProgress();

  const doneTotal = ALL_LESSONS.filter((l) => progress.completedLessons[l.id]).length;
  const pct = Math.round((doneTotal / ALL_LESSONS.length) * 100);
  const continueLesson = nextLessonToContinue(ALL_LESSONS, progress);
  const item = fadeUp;

  return (
    <div className="course">
      {/* Приветствие и прогресс */}
      <motion.section
        className="hero"
        variants={staggerChildren(0.08, 0.05)}
        initial="hidden"
        animate="visible"
        aria-label="Обзор курса"
      >
        <motion.p className="hero-overline" variants={item}>
          Курс · 6 тем · 30 уроков
        </motion.p>
        <motion.h1 className="hero-title" variants={item}>
          Анимация — это навык.<br />Здесь его тренируют.
        </motion.h1>
        <motion.p className="hero-lead" variants={item}>
          Привет, {user?.name}! Живые демонстрации, понятные объяснения и практика
          «Попробуй повторить». Прогресс сохраняется автоматически.
        </motion.p>

        <motion.div className="hero-panel" variants={item}>
          <div className="hero-progress">
            <div
              className="hero-ring"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Общий прогресс курса"
            >
              <svg viewBox="0 0 72 72" width={72} height={72} aria-hidden="true">
                <circle cx="36" cy="36" r="31" className="hero-ring-track" strokeWidth="7" fill="none" />
                <motion.circle
                  cx="36"
                  cy="36"
                  r="31"
                  className="hero-ring-fill"
                  strokeWidth="7"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 31}
                  initial={false}
                  animate={{ strokeDashoffset: 2 * Math.PI * 31 * (1 - pct / 100) }}
                  transition={springSoft}
                  transform="rotate(-90 36 36)"
                />
              </svg>
              <span className="hero-ring-num">
                {pct}
                <i>%</i>
              </span>
            </div>
            <div className="hero-progress-text">
              <b>
                {doneTotal} из {ALL_LESSONS.length} уроков
              </b>
              <p className="small muted">
                {doneTotal === 0
                  ? 'Начните с первой темы — основы движения'
                  : doneTotal === ALL_LESSONS.length
                    ? 'Курс пройден полностью. Отличная работа!'
                    : 'Курс идёт по плану — продолжайте в том же ритме'}
              </p>
            </div>
          </div>

          {continueLesson && (
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} transition={springSoft}>
              <Button size="lg" onClick={() => onOpenLesson(continueLesson.id)}>
                {doneTotal === 0 ? 'Начать первый урок' : 'Продолжить обучение'} →
              </Button>
            </motion.div>
          )}
        </motion.div>
      </motion.section>

      {/* Программа: 6 тем, 5 уроков в каждой */}
      <section className="program" aria-label="Программа курса">
        <div className="program-head">
          <h2>Программа</h2>
          <p className="small muted">Все 30 уроков на одной странице</p>
        </div>

        <motion.div
          className="program-list"
          variants={staggerChildren(0.09, 0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.06 }}
        >
          {TOPICS.map((topic, ti) => {
            const lessons = lessonsByTopic(topic.id);
            const done = lessons.filter((l) => progress.completedLessons[l.id]).length;
            return (
              <motion.section
                key={topic.id}
                className="topic"
                variants={fadeUp}
                aria-label={topic.title}
              >
                <header className="topic-head">
                  <motion.div
                    className="topic-visual"
                    style={{ background: topic.gradient }}
                    whileHover={{ scale: 1.03, rotate: -1 }}
                    transition={springSoft}
                    aria-hidden="true"
                  >
                    <TopicPreview kind={topic.preview} />
                  </motion.div>
                  <div className="topic-info">
                    <p className="topic-eyebrow micro">Тема {ti + 1}</p>
                    <h3 className="topic-title">{topic.title}</h3>
                    <p className="topic-desc small">{topic.description}</p>
                  </div>
                  <div className="topic-progress" aria-label={`Завершено уроков в теме: ${done} из ${lessons.length}`}>
                    <b>
                      {done}
                      <span aria-hidden="true">/</span>
                      {lessons.length}
                    </b>
                    <span className="micro muted">уроков</span>
                    <div className="topic-track">
                      <motion.span
                        className="topic-fill"
                        initial={false}
                        animate={{ width: `${(done / lessons.length) * 100}%` }}
                        transition={springSoft}
                      />
                    </div>
                  </div>
                </header>
                <ol className="topic-lessons">
                  {lessons.map((l, i) => (
                    <LessonRow key={l.id} lesson={l} index={i} onOpen={onOpenLesson} />
                  ))}
                </ol>
              </motion.section>
            );
          })}
        </motion.div>
      </section>
    </div>
  );
}
