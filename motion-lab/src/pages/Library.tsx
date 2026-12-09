/* ============================================================
   Motion Lab — «Библиотека» / Практика: все 30 заданий курса
   ============================================================ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ALL_LESSONS } from '../data/course';
import { TOPICS } from '../data/topics';
import { useProgress } from '../progress/ProgressContext';
import { Badge, Button, Card } from '../components/ui/Kit';

type Filter = 'all' | 'todo' | 'done';

export function Library() {
  const { progress } = useProgress();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');

  const tasks = ALL_LESSONS.filter((l) => {
    const done = progress.tasks[l.id]?.done;
    if (filter === 'todo') return !done;
    if (filter === 'done') return done;
    return true;
  });

  const doneCount = ALL_LESSONS.filter((l) => progress.tasks[l.id]?.done).length;

  return (
    <section className="container" style={{ padding: 'var(--sp-7) var(--sp-4) var(--sp-8)' }}>
      <h1 style={{ fontSize: 'var(--fs-h1)', marginBottom: 8 }}>Библиотека практики</h1>
      <p className="muted" style={{ marginBottom: 'var(--sp-5)', maxWidth: 640 }}>
        Все задания курса «Попробуй повторить» в одном месте: настройка кривых, feedback-состояния,
        переходы, ритм, иерархия и доступность. Выполнение каждого задания сохраняется в аккаунте.
      </p>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 'var(--sp-5)' }}>
        <div className="tabs" role="tablist" aria-label="Фильтр заданий">
          {([['all', `Все · 30`], ['todo', `Осталось · ${30 - doneCount}`], ['done', `Выполнено · ${doneCount}`]] as const).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={filter === id}
              className={`tab${filter === id ? ' is-active' : ''}`}
              onClick={() => setFilter(id as Filter)}
            >
              {label}
            </button>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/playground')}>
          Motion Playground →
        </Button>
      </div>

      <div className="stack gap-4">
        {tasks.length === 0 ? (
          <Card padLg className="empty">
            <div className="empty-icon" aria-hidden="true">✓</div>
            <p>Все задания выполнены. Отличная дисциплина практики!</p>
          </Card>
        ) : (
          tasks.map((lesson) => {
            const topic = TOPICS.find((t) => t.id === lesson.topicId);
            const task = progress.tasks[lesson.id];
            return (
              <Card key={lesson.id} className="lib-row">
                <div className="stack gap-2" style={{ flex: '1 1 380px', minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Badge tone="neutral">{topic?.short}</Badge>
                    <span className="micro muted">Урок № {lesson.globalNumber}</span>
                    {task?.done ? <Badge tone="success">✓ Выполнено</Badge> : <Badge tone="accent">Ждёт практики</Badge>}
                  </div>
                  <h3 style={{ fontSize: '1.05rem' }}>{lesson.title}</h3>
                  <p className="small muted" style={{ lineHeight: 1.5 }}>{lesson.task.goal}</p>
                  {task?.done && (
                    <p className="micro muted">
                      Выполнено {task.completedAt ? new Date(task.completedAt).toLocaleDateString('ru-RU') : ''}
                    </p>
                  )}
                </div>
                <Link to={`/lesson/${lesson.id}`} style={{ flexShrink: 0 }}>
                  <Button size="sm" variant="secondary">
                    {task?.done ? 'Повторить' : 'К заданию'} →
                  </Button>
                </Link>
              </Card>
            );
          })
        )}
      </div>
    </section>
  );
}
