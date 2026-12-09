/* ============================================================
   Motion Lab — страница темы: список из пяти уроков
   ============================================================ */

import { Link, useParams } from 'react-router-dom';
import { getTopic } from '../data/topics';
import { lessonsByTopic } from '../data/course';
import { useProgress } from '../progress/ProgressContext';
import { lessonStatus, topicProgress } from '../progress/adapters/localProgress';
import { Badge, ProgressBar, StatusBadge } from '../components/ui/Kit';
import { NotFound } from './NotFound';

export function TopicPage() {
  const { topicId } = useParams();
  const topic = topicId ? getTopic(topicId) : undefined;
  const { progress } = useProgress();

  if (!topic) return <NotFound />;

  const lessons = lessonsByTopic(topic.id);
  const tp = topicProgress(lessons, progress);
  const pct = Math.round((tp.done / tp.total) * 100);
  const status = tp.done === 0 ? 'not-started' : tp.done === tp.total ? 'completed' : 'in-progress';

  return (
    <section className="container" style={{ padding: 'var(--sp-6) var(--sp-4) var(--sp-8)' }}>
      <Link to="/learn" className="back-link">
        ← Все темы
      </Link>

      <div className="topic-hero" style={{ background: topic.gradient }}>
        <div className="stack gap-3" style={{ maxWidth: 640, position: 'relative' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>{topic.short}</span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              {tp.done}/{tp.total} уроков · {pct}%
            </span>
          </div>
          <h1 style={{ fontSize: 'var(--fs-h1)' }}>{topic.title}</h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.05rem' }}>{topic.description}</p>
        </div>
      </div>

      <div className="stack gap-2" style={{ marginBottom: 'var(--sp-5)' }}>
        <div className="small" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="muted">Прогресс темы</span>
          <span style={{ fontWeight: 600 }}>{pct}%</span>
        </div>
        <ProgressBar value={tp.done} max={tp.total} label={`Прогресс темы ${topic.title}`} />
      </div>

      <h2 className="section-title" style={{ fontSize: 'var(--fs-h3)' }}>
        Уроки темы <StatusBadge status={status} />
      </h2>

      <div className="lesson-list">
        {lessons.map((lesson) => {
          const st = lessonStatus(lesson, progress);
          return (
            <Link
              key={lesson.id}
              to={`/lesson/${lesson.id}`}
              className="lesson-row card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <span className={`lesson-num${st === 'completed' ? ' is-done' : st === 'in-progress' ? ' is-current' : ''}`}>
                {st === 'completed' ? '✓' : lesson.globalNumber}
              </span>
              <div className="stack gap-1" style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ fontSize: '1.02rem' }}>{lesson.title}</h3>
                <p className="small muted" style={{ lineHeight: 1.45 }}>{lesson.goal}</p>
              </div>
              <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="badge badge-outline">Урок {lesson.index}/5</span>
                <StatusBadge status={st} />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
