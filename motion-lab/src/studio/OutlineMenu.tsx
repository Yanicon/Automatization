/* ============================================================
   Motion Lab — меню программы курса (ЛЕВАЯ колонка урока).

   Swiss-аккордеон: каждая тема — отдельная раскрывающаяся
   плашка, по умолчанию СВЕРНУТА. По клику раскрывается список
   уроков темы (пружинная анимация высоты), чтобы выбрать урок.
   Тема с открытым уроком раскрывается автоматически.
   Пройденные уроки получают пружинную галочку, текущий
   подсвечивается пилюлей (layoutId), прогресс растёт на глазах.
   ============================================================ */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lesson } from '../types/course';
import { TOPICS } from '../data/topics';
import { lessonsByTopic } from '../data/course';
import { useProgress } from '../progress/ProgressContext';
import { easeStandard, springPop, springSoft } from '../motion/presets';

interface OutlineMenuProps {
  /** Урок, открытый сейчас */
  activeId: string | null;
  onOpen: (lessonId: string) => void;
  /** Закрыть (используется мобильной шторкой) */
  onClose?: () => void;
}

/** Индикатор состояния урока: пустой → в процессе → галочка */
function StatusDot({ done, visited }: { done: boolean; visited: boolean }) {
  return (
    <span className={`outline-dot${done ? ' is-done' : visited ? ' is-visited' : ''}`} aria-hidden="true">
      <AnimatePresence initial={false}>
        {done && (
          <motion.svg
            key="check"
            viewBox="0 0 12 12"
            className="outline-check"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={springPop}
          >
            <motion.path
              d="M2.6 6.3 L5 8.7 L9.4 3.6"
              fill="none"
              stroke="#fff"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut', delay: 0.06 }}
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  );
}

export function OutlineMenu({ activeId, onOpen, onClose }: OutlineMenuProps) {
  const { progress } = useProgress();

  const allLessons: Lesson[] = TOPICS.flatMap((t) => lessonsByTopic(t.id));
  const doneTotal = allLessons.filter((l) => progress.completedLessons[l.id]).length;
  const pct = allLessons.length ? Math.round((doneTotal / allLessons.length) * 100) : 0;

  const activeTopicId = allLessons.find((l) => l.id === activeId)?.topicId ?? null;

  /** Раскрытые темы. По умолчанию все свернуты, кроме темы
      открытого урока — иначе пользователь потеряет позицию. */
  const [openTopics, setOpenTopics] = useState<Set<string>>(
    () => new Set(activeTopicId ? [activeTopicId] : []),
  );

  // При переходе к уроку из другой темы — раскрываем её (свернутые остаются)
  useEffect(() => {
    if (!activeTopicId) return;
    setOpenTopics((prev) => (prev.has(activeTopicId) ? prev : new Set([...prev, activeTopicId])));
  }, [activeTopicId]);

  const toggleTopic = (topicId: string) => {
    setOpenTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  };

  return (
    <div className="outline" role="navigation" aria-label="Программа курса">
      <div className="outline-head">
        <div className="outline-head-row">
          <p className="outline-title">Программа</p>
          {onClose && (
            <button type="button" className="outline-close" onClick={onClose} aria-label="Закрыть содержание">
              Закрыть
            </button>
          )}
        </div>
        <p className="outline-count">
          <b>{String(doneTotal).padStart(2, '0')}</b>
          <span aria-hidden="true"> / </span>
          {allLessons.length} пройдено
        </p>
        <div
          className="outline-track"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Общий прогресс курса"
        >
          <motion.div className="outline-fill" animate={{ width: `${pct}%` }} transition={springSoft} />
        </div>
      </div>

      <div className="outline-body">
        {TOPICS.map((topic, ti) => {
          const lessons = lessonsByTopic(topic.id);
          const done = lessons.filter((l) => progress.completedLessons[l.id]).length;
          const isOpen = openTopics.has(topic.id);
          return (
            <section key={topic.id} className="outline-topic" aria-label={topic.title}>
              <button
                type="button"
                className="outline-acc-head"
                onClick={() => toggleTopic(topic.id)}
                aria-expanded={isOpen}
              >
                <span className="outline-acc-index" aria-hidden="true">
                  {String(ti + 1).padStart(2, '0')}
                </span>
                <span className="outline-acc-title">{topic.title}</span>
                <span className={`outline-acc-count${done > 0 ? ' has-done' : ''}`}>
                  {done}/{lessons.length}
                </span>
                <motion.span
                  className="outline-acc-chevron"
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={springSoft}
                  aria-hidden="true"
                >
                  ▼
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ul
                    className="outline-list"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: easeStandard }}
                    style={{ overflow: 'hidden' }}
                  >
                    {lessons.map((l) => {
                      const isDone = !!progress.completedLessons[l.id];
                      const task = progress.tasks[l.id];
                      const visited =
                        progress.lastLessonId === l.id || !!task?.checklist?.some(Boolean) || !!task?.done;
                      const isActive = l.id === activeId;
                      return (
                        <li key={l.id}>
                          <button
                            type="button"
                            className={`outline-item${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}`}
                            onClick={() => onOpen(l.id)}
                            aria-current={isActive ? 'true' : undefined}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="outline-active-pill"
                                className="outline-pill"
                                transition={springSoft}
                                aria-hidden="true"
                              />
                            )}
                            <StatusDot done={isDone} visited={visited} />
                            <span className="outline-num">{l.globalNumber}</span>
                            <span className="outline-label">{l.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>
    </div>
  );
}
