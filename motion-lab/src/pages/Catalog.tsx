/* ============================================================
   Motion Lab — каталог тем «Обучение»
   ============================================================ */

import { Link } from 'react-router-dom';
import { TOPICS } from '../data/topics';
import { lessonsByTopic } from '../data/course';
import { useProgress } from '../progress/ProgressContext';
import { topicProgress } from '../progress/adapters/localProgress';
import { Badge, ProgressBar, StatusBadge } from '../components/ui/Kit';
import { TopicPreview } from '../components/TopicPreview';

export function Catalog() {
  const { progress } = useProgress();

  return (
    <section className="container" style={{ padding: 'var(--sp-7) var(--sp-4)' }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--sp-6)' }}>
        <span className="hero-kicker">Каталог обучения</span>
        <h1 style={{ fontSize: 'var(--fs-h1)', marginTop: 'var(--sp-3)' }}>Шесть тем движения</h1>
        <p className="hero-sub" style={{ marginTop: 'var(--sp-3)', marginBottom: 0 }}>
          Каждая тема — пять уроков: живая демонстрация, разбор принципа и задание «Попробуй повторить».
        </p>
      </div>

      <div className="topics-grid">
        {TOPICS.map((topic, i) => {
          const lessons = lessonsByTopic(topic.id);
          const tp = topicProgress(lessons, progress);
          const pct = Math.round((tp.done / tp.total) * 100);
          const status = tp.done === 0 ? 'not-started' : tp.done === tp.total ? 'completed' : 'in-progress';
          return (
            <Link
              key={topic.id}
              to={`/learn/${topic.id}`}
              className="card card-hover"
              style={{ display: 'block', color: 'inherit', textDecoration: 'none', overflow: 'hidden' }}
            >
              <TopicPreview kind={topic.preview} />
              <div style={{ padding: 'var(--sp-5)' }} className="stack gap-3">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Badge tone="neutral">Тема {i + 1}</Badge>
                  <StatusBadge status={status} />
                </div>
                <h2 style={{ fontSize: '1.15rem', lineHeight: 1.3 }}>{topic.title}</h2>
                <p className="small muted" style={{ minHeight: 42 }}>{topic.description}</p>
                <ul className="stack gap-1 small muted" style={{ listStyle: 'none' }}>
                  {lessons.map((l) => (
                    <li key={l.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ color: progress.completedLessons[l.id] ? 'var(--success)' : 'var(--text-tertiary)', fontSize: '0.7rem' }}>
                        {progress.completedLessons[l.id] ? '●' : '○'}
                      </span>
                      {l.title}
                    </li>
                  ))}
                </ul>
                <div className="stack gap-2">
                  <div className="small" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="muted">{tp.done}/{tp.total} уроков</span>
                    <span style={{ fontWeight: 600 }}>{pct}%</span>
                  </div>
                  <ProgressBar value={tp.done} max={tp.total} label={`Прогресс темы ${topic.title}`} />
                </div>
                <span className="small" style={{ fontWeight: 600, color: 'var(--accent-strong)' }}>
                  Открыть тему →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
