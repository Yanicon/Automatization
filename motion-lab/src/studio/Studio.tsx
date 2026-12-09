/* ============================================================
   Motion Lab — студия: единственная страница приложения.

   Каркас: фиксированная шапка (логотип, прогресс, никнейм) и
   два вида в одном окне — «Программа» и «Урок». У открытого
   урока справа живёт меню программы, которое заполняется по
   мере выполнения уроков. На мобильном меню превращается в
   выдвижную шторку.
   ============================================================ */

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../auth/AuthContext';
import { ALL_LESSONS, getLesson } from '../data/course';
import { useProgress } from '../progress/ProgressContext';
import { Button, Field, Modal } from '../components/ui/Kit';
import { useToast } from '../components/ui/Toast';
import { LogoMark, Wordmark } from './Brand';
import { CourseView } from './CourseView';
import { LessonView } from './LessonView';
import { OutlineMenu } from './OutlineMenu';
import {
  fadeScale,
  hoverPress,
  springSoft,
  viewVariants,
  viewVariantsReduced,
} from '../motion/presets';

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

export function Studio() {
  const { user, signOut, rename } = useAuth();
  const { progress } = useProgress();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  /** Какой урок открыт (null — страница программы) */
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false); // выпадающее меню пользователя
  const [renameOpen, setRenameOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // мобильная шторка с программой
  const [nickname, setNickname] = useState('');
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const lesson = openLessonId ? getLesson(openLessonId) : undefined;
  const doneTotal = ALL_LESSONS.filter((l) => progress.completedLessons[l.id]).length;
  const view = reduceMotion ? viewVariantsReduced : viewVariants;

  const openLesson = (id: string) => {
    setOpenLessonId(id);
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  };

  const backToCourse = () => {
    setOpenLessonId(null);
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  };

  // Закрывать меню пользователя по клику вне и по Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!userMenuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Закрывать мобильную шторку по Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  // При смене никнейма шторку и меню закрываем
  useEffect(() => {
    if (!renameOpen) return;
    setNickname(user?.name ?? '');
    setNicknameError(null);
  }, [renameOpen, user?.name]);

  const submitRename = () => {
    try {
      rename(nickname);
      setRenameOpen(false);
      toast('Никнейм обновлён', 'success');
    } catch (err) {
      setNicknameError(err instanceof Error ? err.message : 'Не удалось сохранить');
    }
  };

  return (
    <div className="studio">
      {/* Фиксированная шапка */}
      <header className="topbar">
        <div className="topbar-inner">
          <button type="button" className="topbar-logo" onClick={backToCourse} aria-label="Motion Lab — к странице уроков">
            <LogoMark size={28} />
            <Wordmark />
          </button>

          <div className="topbar-side">
            <span className="topbar-progress" title="Прогресс курса">
              <span className="topbar-progress-num">
                <b>{String(doneTotal).padStart(2, '0')}</b>/{ALL_LESSONS.length}
              </span>
              <span className="topbar-track" aria-hidden="true">
                <motion.span
                  className="topbar-fill"
                  initial={false}
                  animate={{ width: `${(doneTotal / ALL_LESSONS.length) * 100}%` }}
                  transition={springSoft}
                />
              </span>
            </span>

            <div className="user-zone" ref={userMenuRef}>
              <motion.button
                type="button"
                className="user-chip"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                whileTap={hoverPress}
                transition={springSoft}
              >
                <span className="avatar" aria-hidden="true">{initialsOf(user?.name ?? '')}</span>
                <span className="user-chip-name">{user?.name}</span>
                <span className={`user-chip-caret${menuOpen ? ' is-open' : ''}`} aria-hidden="true">▾</span>
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="user-menu"
                    role="menu"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={springSoft}
                  >
                    <p className="user-menu-name micro muted">{user?.name}</p>
                    <button
                      type="button"
                      role="menuitem"
                      className="user-menu-item"
                      onClick={() => {
                        setMenuOpen(false);
                        setRenameOpen(true);
                      }}
                    >
                      Сменить никнейм
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="user-menu-item is-danger"
                      onClick={() => {
                        setMenuOpen(false);
                        signOut();
                        toast('Вы вышли — сессия забыта, прогресс остался', 'info');
                      }}
                    >
                      Выйти
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* Основное содержимое: программа или урок */}
      <main className="studio-main">
        <AnimatePresence mode="wait" initial={false}>
          {lesson ? (
            <motion.div key="lesson" className="lesson-grid" variants={view} initial="hidden" animate="visible" exit="exit">
              {/* ЛЕВОЕ меню программы: колонка слева, контент — справа */}
              <div className={`lesson-aside${drawerOpen ? ' is-open' : ''}`}>
                <OutlineMenu activeId={lesson.id} onOpen={openLesson} onClose={drawerOpen ? () => setDrawerOpen(false) : undefined} />
              </div>

              <LessonView key={lesson.id} lesson={lesson} onOpenLesson={openLesson} onBack={backToCourse} />
              {drawerOpen && <div className="drawer-overlay" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}
            </motion.div>
          ) : (
            <motion.div key="course" variants={view} initial="hidden" animate="visible" exit="exit">
              <CourseView onOpenLesson={openLesson} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Кнопка шторки на мобильном (только внутри урока) */}
      {lesson && (
        <button
          type="button"
          className="drawer-fab"
          onClick={() => setDrawerOpen(true)}
          aria-label="Открыть программу курса"
        >
          ☰ Программа
        </button>
      )}

      <footer className="footer">
        <div className="footer-inner">
          <span>Motion Lab — интерактивная платформа по анимации в интерфейсах</span>
          <span>6 тем · 30 уроков · прогресс хранится в вашем браузере</span>
        </div>
      </footer>

      {/* Смена никнейма */}
      <Modal open={renameOpen} onClose={() => setRenameOpen(false)} title="Сменить никнейм">
        <Field
          label="Новый никнейм"
          value={nickname}
          error={nicknameError}
          hint="Прогресс привязан к никнейму: у нового имени прогресс начнётся заново"
          maxLength={24}
          autoFocus
          onChange={(e) => {
            setNickname(e.target.value);
            if (nicknameError) setNicknameError(null);
          }}
        />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Button variant="ghost" onClick={() => setRenameOpen(false)}>Отмена</Button>
          <Button onClick={submitRename}>Сохранить</Button>
        </div>
      </Modal>
    </div>
  );
}
