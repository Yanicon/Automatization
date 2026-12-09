/* ============================================================
   Motion Lab — главная / Dashboard
   ============================================================ */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useProgress } from '../progress/ProgressContext';
import { overallProgress, nextLessonToContinue, topicProgress } from '../progress/adapters/localProgress';
import { ALL_LESSONS, lessonsByTopic } from '../data/course';
import { TOPICS } from '../data/topics';
import { Badge, Button, Card, ProgressBar, ProgressRing, StatusBadge } from '../components/ui/Kit';
import { TopicPreview } from '../components/TopicPreview';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export function Dashboard() {
  const { user } = useAuth();
  const { progress } = useProgress();
  const navigate = useNavigate();

  const overall = overallProgress(ALL_LESSONS, progress);
  const continueLesson = nextLessonToContinue(ALL_LESSONS, progress);
  const lastTopic = continueLesson ? TOPICS.find((t) => t.id === continueLesson.topicId) : undefined;
  const openTask = ALL_LESSONS.find((l) => !progress.tasks[l.id]?.done) ?? null;

  return (
    <>
      {/* Hero с приветствием и CTA */}
      <section className="container hero" style={{ paddingBottom: 0 }}>
        <span className="hero-kicker">Курс · 6 тем · 30 уроков</span>
        <h1>
          {greeting()}, {user?.name.split(' ')[0]}.
          <br />
          <span style={{ background: 'var(--accent-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            Движение ждёт продолжения.
          </span>
        </h1>
        <p className="hero-sub">
          Вы изучаете анимацию интерфейсов на управляемых примерах: каждое демо можно замедлить,
          настроить и повторить самостоятельно.
        </p>
        {continueLesson && (
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
            <Button size="lg" onClick={() => navigate(`/lesson/${continueLesson.id}`)}>
              Продолжить обучение
            </Button>
            <span className="small muted">
              Урок {continueLesson.globalNumber} · «{continueLesson.title}»
            </span>
          </div>
        )}
      </section>

      {/* Прогресс + продолжение + задание */}
      <section className="container" style={{ marginTop: 'var(--sp-7)' }}>
        <div className="dash-grid">
          <Card padLg className="dash-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <ProgressRing value={overall.done} max={overall.total} size={104}>
                <b style={{ fontSize: '1.3rem' }}>{overall.percent}%</b>
                <span className="micro muted">{overall.done} из {overall.total}</span>
              </ProgressRing>
              <div className="stack gap-2">
                <h3 style={{ fontSize: 'var(--fs-h3)' }}>Общий прогресс курса</h3>
                <p className="small muted">
                  {overall.done === 0
                    ? 'Начните с первой темы — основы движения.'
                    : overall.done === overall.total
                      ? 'Курс пройден полностью. Отличная работа!'
                      : `Пройдено ${overall.done} из ${overall.total} уроков. Продолжайте в своём ритме.`}
                </p>
                <Link to="/progress" className="small" style={{ fontWeight: 600 }}>
                  Подробнее о прогрессе →
                </Link>
              </div>
            </div>
          </Card>

          {continueLesson && (
            <Card padLg className="dash-card">
              <div className="stack gap-3">
                <Badge tone="accent">Последний открытый урок</Badge>
                <h3 style={{ fontSize: 'var(--fs-h3)', lineHeight: 1.25 }}>{continueLesson.title}</h3>
                <p className="small muted">{lastTopic?.title} · урок {continueLesson.index} из 5</p>
                <p className="small" style={{ color: 'var(--text-secondary)' }}>{continueLesson.goal}</p>
                <div>
                  <Button size="sm" onClick={() => navigate(`/lesson/${continueLesson.id}`)}>
                    Открыть урок
                  </Button>
                </div>
              </div>
            </Card>
          )}

          <Card padLg className="dash-card">
            <div className="stack gap-3">
              <Badge tone="warning">Попробуй повторить</Badge>
              {openTask ? (
                <>
                  <h3 style={{ fontSize: 'var(--fs-h3)', lineHeight: 1.25 }}>Домашнее задание ждёт</h3>
                  <p className="small muted">Урок {openTask.globalNumber} · «{openTask.title}»</p>
                  <p className="small" style={{ color: 'var(--text-secondary)' }}>{openTask.task.goal}</p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/lesson/${openTask.id}`)}>
                      К заданию
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => navigate('/library')}>
                      Все задания
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <h3 style={{ fontSize: 'var(--fs-h3)' }}>Все задания выполнены</h3>
                  <p className="small muted">Загляните в лабораторию и поэкспериментируйте с кривыми.</p>
                  <div>
                    <Button size="sm" variant="secondary" onClick={() => navigate('/playground')}>
                      Открыть Playground
                    </Button>
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* Темы курса */}
      <section className="container section" id="topics">
        <h2 className="section-title">Темы курса</h2>
        <p className="section-sub">
          Шесть направлений: от базовых свойств движения до переходов между экранами.
          В каждой теме — пять уроков с живыми демонстрациями и практикой.
        </p>
        <div className="topics-grid">
          {TOPICS.map((topic) => {
            const lessons = lessonsByTopic(topic.id);
            const tp = topicProgress(lessons, progress);
            const pct = Math.round((tp.done / tp.total) * 100);
            const status = tp.done === 0 ? 'not-started' : tp.done === tp.total ? 'completed' : 'in-progress';
            return (
              <Link key={topic.id} to={`/learn/${topic.id}`} className="card card-hover" style={{ display: 'block', color: 'inherit', textDecoration: 'none', overflow: 'hidden' }}>
                <TopicPreview kind={topic.preview} />
                <div style={{ padding: 'var(--sp-5)' }} className="stack gap-3">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <Badge tone="neutral">{topic.short}</Badge>
                    <StatusBadge status={status} />
                  </div>
                  <h3 style={{ fontSize: '1.12rem', lineHeight: 1.3 }}>{topic.title}</h3>
                  <p className="small muted" style={{ minHeight: 44 }}>{topic.description}</p>
                  <div className="stack gap-2">
                    <div className="small" style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="muted">{tp.done}/{tp.total} уроков</span>
                      <span style={{ fontWeight: 600 }}>{pct}%</span>
                    </div>
                    <ProgressBar value={tp.done} max={tp.total} label={`Прогресс темы ${topic.title}`} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Лаборатория */}
      <section className="container section" style={{ paddingTop: 0 }}>
        <Card padLg className="lab-banner">
          <div className="stack gap-3" style={{ maxWidth: 560 }}>
            <Badge tone="accent">Motion Playground</Badge>
            <h2 style={{ fontSize: 'var(--fs-h2)' }}>Лаборатория движения</h2>
            <p className="small" style={{ color: 'var(--text-secondary)' }}>
              Настройте duration, easing, delay и расстояние на живых примерах, сравните варианты
              на таймлайне и скопируйте CSS для своего проекта.
            </p>
            <div>
              <Button onClick={() => navigate('/playground')}>Открыть лабораторию</Button>
            </div>
          </div>
        </Card>
      </section>
    </>
  );
}
