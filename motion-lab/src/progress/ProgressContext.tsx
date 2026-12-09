/* ============================================================
   Motion Lab — контекст прогресса обучения.
   Все изменения сохраняются через ProgressAdapter и восстанавливаются
   при перезагрузке страницы и повторном визите.
   ============================================================ */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { progressAdapter } from './adapters/localProgress';
import { emptyProgress, type UserProgress } from '../types/course';
import { useAuth } from '../auth/AuthContext';

interface ProgressContextValue {
  progress: UserProgress;
  ready: boolean;
  setLessonCompleted: (lessonId: string, completed: boolean) => void;
  markVisited: (lessonId: string) => void;
  setTaskDone: (lessonId: string, done: boolean) => void;
  setChecklist: (lessonId: string, checked: boolean[]) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue>({
  progress: emptyProgress(),
  ready: false,
  setLessonCompleted: () => {},
  markVisited: () => {},
  setTaskDone: () => {},
  setChecklist: () => {},
  resetProgress: () => {},
});

export const useProgress = () => useContext(ProgressContext);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<UserProgress>(emptyProgress());
  const [ready, setReady] = useState(false);
  // Защита от гонки: пока загруженный прогресс не готов, записи запрещены,
  // чтобы markVisited при монтировании страницы не перезаписал localStorage пустотой
  const readyRef = useRef(false);

  // Загрузка прогресса пользователя (при входе и перезагрузке)
  useEffect(() => {
    if (!user) {
      readyRef.current = false;
      setProgress(emptyProgress());
      setReady(false);
      return;
    }
    readyRef.current = false;
    setReady(false);
    let alive = true;
    progressAdapter.load(user.id).then((p) => {
      if (alive) {
        setProgress(p);
        readyRef.current = true;
        setReady(true);
      }
    });
    return () => {
      alive = false;
    };
  }, [user]);

  const persist = useCallback(
    (next: UserProgress) => {
      // Пока прогресс не загружен, не пишем — иначе затрём сохранённые данные
      if (!user || !readyRef.current) return;
      setProgress(next);
      void progressAdapter.save(user.id, next);
    },
    [user]
  );

  const setLessonCompleted = useCallback(
    (lessonId: string, completed: boolean) => {
      persist({
        ...progress,
        completedLessons: { ...progress.completedLessons, [lessonId]: completed },
        lastLessonId: lessonId,
      });
    },
    [progress, persist]
  );

  const markVisited = useCallback(
    (lessonId: string) => {
      if (progress.lastLessonId === lessonId) return;
      persist({ ...progress, lastLessonId: lessonId });
    },
    [progress, persist]
  );

  const setTaskDone = useCallback(
    (lessonId: string, done: boolean) => {
      const prev = progress.tasks[lessonId];
      const checklist = prev?.checklist ?? [false, false, false];
      persist({
        ...progress,
        tasks: {
          ...progress.tasks,
          [lessonId]: { done, checklist, completedAt: done ? Date.now() : undefined },
        },
      });
    },
    [progress, persist]
  );

  const setChecklist = useCallback(
    (lessonId: string, checked: boolean[]) => {
      const prev = progress.tasks[lessonId];
      const done = prev?.done && checked.every(Boolean);
      persist({
        ...progress,
        tasks: {
          ...progress.tasks,
          [lessonId]: {
            done: done ?? prev?.done ?? false,
            checklist: checked,
            completedAt: done ? prev?.completedAt : undefined,
          },
        },
      });
    },
    [progress, persist]
  );

  const resetProgress = useCallback(() => {
    const fresh = emptyProgress();
    persist(fresh);
    if (user) void progressAdapter.clear(user.id);
    setProgress(fresh);
  }, [persist, user]);

  const value = useMemo(
    () => ({ progress, ready, setLessonCompleted, markVisited, setTaskDone, setChecklist, resetProgress }),
    [progress, ready, setLessonCompleted, markVisited, setTaskDone, setChecklist, resetProgress]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
