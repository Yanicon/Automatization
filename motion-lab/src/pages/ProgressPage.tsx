/* ============================================================
   Motion Lab — страница «Мой прогресс»
   ============================================================ */

import { Link, useNavigate } from 'react-router-dom';
import { ALL_LESSONS, lessonsByTopic } from '../data/course';
import { TOPICS } from '../data/topics';
import { useProgress } from '../progress/ProgressContext';
import { overallProgress, topicProgress } from '../progress/adapters/localProgress';
import { Badge, Button, Card, ProgressBar, ProgressRing } from '../components/ui/Kit';

export function ProgressPage() {
  const { progress, ready } = useProgress();
  const navigate = useNavigate();
  const overall = overallProgress(ALL_LESSONS, progress);

  const completedLessons = ALL_LESSONS.filter((l) => progress.completedLessons[l.id]);
  const doneTasks = ALL_LESSONS.filter((l) => progress.tasks[l.id]?.done);
  const started = new Date(progress.updatedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  if (!ready) {
    return (
      <div className="container" style={{ padding: 'var(--sp-8) var(--sp-4)' }} aria-busy="true">
        <span className="skeleton" style={{ width: 260, height: 26, display: 'inline-block' }} />
      </div>
    );
  }

  return (
    <section className="container" style={{ padding: 'var(--sp-7) var(--sp-4) var(--sp-8)' }}>
      <h1 style={{ fontSize: 'var(--fs-h1)', marginBottom: 8 }}>Мой прогресс</h1>
      <p className="muted" style={{ marginBottom: 'var(--sp-6)' }}>
        Данные обновляются автоматически и сохраняются в вашем аккаунте между посещениями.
        Последнее изменение: {started}.
      </p>

      <div className="dash-grid" style={{ marginBottom: 'var(--sp-6)' }}>
        <Card padLg>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ProgressRing value={overall.done} max={overall.total} size={110}>
              <b style={{ fontSize: '1.35rem' }}>{overall.percent}%</b>
              <span className="micro muted">{overall.done}/{overall.total}</span>
            </ProgressRing>
            <div className="stack gap-2">
              <h3 style={{ fontSize: 'var(--fs-h3)' }}>Курс Motion Lab</h3>
              <p className="small muted">
                {overall.done === overall.total
                  ? 'Все 30 уроков завершены — впечатляющий результат!'
                  : `${overall.total - overall.done} уроков осталось до полного курса.`}
              </p>
              <p className="small muted">Заданий выполнено: <b style={{ color: 'var(--text)' }}>{doneTasks.length}/30</b></p>
            </div>
          </div>
        </Card>

        <Card padLg>
          <div className="stack gap-3">
            <h3 style={{ fontSize: 'var(--fs-h3)' }}>Завершённые уроки</h3>
            {completedLessons.length === 0 ? (
              <p className="small muted">Пока пусто. Начните первый урок — и он появится здесь.</p>
            ) : (
              <ul className="stack gap-1 small" style={{ listStyle: 'none', maxHeight: 180, overflow: 'auto' }}>
                {completedLessons.map((l) => (
                  <li key={l.id}>
                    <Link to={`/lesson/${l.id}`} style={{ textDecoration: 'none' }}>
                      ✓ № {l.globalNumber} · {l.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Button size="sm" variant="secondary" onClick={() => navigate('/learn')}>
              Продолжить обучение
            </Button>
          </div>
        </Card>

        <Card padLg>
          <div className="stack gap-3">
            <h3 style={{ fontSize: 'var(--fs-h3)' }}>Практика «Попробуй повторить»</h3>
            {doneTasks.length === 0 ? (
              <p className="small muted">
                Ни одного выполненного задания. Откройте любой урок и найдите панель задания.
              </p>
            ) : (
              <p className="small muted">
                Выполнено {doneTasks.length} из 30 заданий. Последнее — «{doneTasks[doneTasks.length - 1].title}».
              </p>
            )}
            <Button size="sm" variant="secondary" onClick={() => navigate('/library')}>
              Открыть библиотеку заданий
            </Button>
          </div>
        </Card>
      </div>

      <h2 className="section-title" style={{ fontSize: 'var(--fs-h3)', marginBottom: 'var(--sp-4)' }}>Прогресс по темам</h2>
      <div className="stack gap-4">
        {TOPICS.map((topic, i) => {
          const lessons = lessonsByTopic(topic.id);
          const tp = topicProgress(lessons, progress);
          const pct = Math.round((tp.done / tp.total) * 100);
          const status = tp.done === 0 ? 'not-started' : tp.done === tp.total ? 'completed' : 'in-progress';
          return (
            <Card key={topic.id} className="lib-row">
              <div className="stack gap-2" style={{ flex: '1 1 320px', minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <b>Тема {i + 1} · {topic.title}</b>
                  {status === 'completed' ? <Badge tone="success">Завершена</Badge> : status === 'in-progress' ? <Badge tone="accent">В процессе</Badge> : <Badge tone="outline">Не начата</Badge>}
                </div>
                <ProgressBar value={tp.done} max={tp.total} label={`Тема ${topic.title}`} />
                <span className="micro muted">{tp.done} из {tp.total} уроков</span>
              </div>
              <Button size="sm" variant="secondary" onClick={() => navigate(`/learn/${topic.id}`)}>
                К теме
              </Button>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
