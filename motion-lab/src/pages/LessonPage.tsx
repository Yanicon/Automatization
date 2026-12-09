/* ============================================================
   Motion Lab — универсальный шаблон урока.
   Все 30 уроков рендерятся одним компонентом; демо приходит
   из реестра по demoId, контент — из типизированных данных.
   ============================================================ */

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getLesson, lessonNeighbors, topicOf } from '../data/course';
import { useProgress } from '../progress/ProgressContext';
import { lessonStatus } from '../progress/adapters/localProgress';
import { Badge, Button, StatusBadge } from '../components/ui/Kit';
import { useToast } from '../components/ui/Toast';
import { DEMO_REGISTRY, demoTitle } from '../demos/registry';
import { NotFound } from './NotFound';

function Reveal({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div className={`reveal${open ? ' is-open' : ''}`}>
      <div>{children}</div>
    </div>
  );
}

function ExplainBlock({ title, paragraphs, numbered }: { title: string; paragraphs: string[]; numbered?: boolean }) {
  return (
    <div className="explain-block">
      <h3>
        {numbered && <span className="explain-num" aria-hidden="true">{title === 'Что происходит' ? '1' : '2'}</span>}
        {title}
      </h3>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function LessonPage() {
  const { lessonId } = useParams();
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  const navigate = useNavigate();
  const { toast } = useToast();
  const { progress, ready, setLessonCompleted, markVisited, setTaskDone, setChecklist } = useProgress();

  const [hintOpen, setHintOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    // Отмечаем визит только когда прогресс загружен: иначе запись затрёт сохранённые данные
    if (lesson && ready) markVisited(lesson.id);
    setHintOpen(false);
    setSolutionOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, ready]);

  if (!lesson) return <NotFound />;

  const topic = topicOf(lesson.topicId);
  const { prev, next } = useMemo(() => lessonNeighbors(lesson), [lesson]);
  const status = lessonStatus(lesson, progress);
  const taskProgress = progress.tasks[lesson.id];
  const checklist = taskProgress?.checklist ?? [false, false, false];
  const Demo = DEMO_REGISTRY[lesson.demoId];

  const allChecked = checklist.every(Boolean);

  const handleChecklist = (idx: number) => {
    const next = checklist.map((v, i) => (i === idx ? !v : v));
    setChecklist(lesson.id, next);
  };

  const handleComplete = () => {
    setLessonCompleted(lesson.id, true);
    toast('Урок отмечен завершённым', 'success');
    setConfirmOpen(false);
    if (next) {
      window.setTimeout(() => navigate(`/lesson/${next.id}`), 700);
    }
  };

  return (
    <article className="container">
      {/* Шапка урока */}
      <header className="lesson-head">
        <div className="lesson-breadcrumb">
          <Link to={`/learn/${topic.id}`} className="badge badge-accent" style={{ textDecoration: 'none' }}>
            {topic.title}
          </Link>
          <span className="badge badge-outline">Урок {lesson.index} из 5</span>
          <span className="badge badge-outline">№ {lesson.globalNumber}/30</span>
          <StatusBadge status={status} />
        </div>
        <h1 className="lesson-title">{lesson.title}</h1>
        <p className="lesson-goal">
          <b style={{ color: 'var(--text)' }}>Цель: </b>
          {lesson.goal}
        </p>
      </header>

      <div className="lesson-grid">
        <div className="lesson-main">
          {/* Демонстрация */}
          <section aria-label="Интерактивная демонстрация">
            {Demo ? <Demo /> : <div className="card card-pad">Демонстрация временно недоступна.</div>}
          </section>

          {/* Объяснение */}
          <section className="card card-pad-lg explain-block-wrap" aria-label="Объяснение принципа">
            <ExplainBlock title="Что происходит" paragraphs={lesson.whatHappens} numbered />
            <div style={{ height: 1, background: 'var(--border)', margin: 'var(--sp-5) 0' }} />
            <ExplainBlock title="Почему это работает" paragraphs={lesson.whyItWorks} numbered />
          </section>

          {/* Сравнение */}
          {lesson.comparison && (
            <section aria-label="Сравнение хорошего и плохого варианта">
              <div className="compare-grid">
                <div className="compare-card is-bad">
                  <h4><span aria-hidden="true">✕</span> {lesson.comparison.bad.title}</h4>
                  <p className="small" style={{ color: 'var(--text-secondary)' }}>{lesson.comparison.bad.text}</p>
                </div>
                <div className="compare-card is-good">
                  <h4><span aria-hidden="true">✓</span> {lesson.comparison.good.title}</h4>
                  <p className="small" style={{ color: 'var(--text-secondary)' }}>{lesson.comparison.good.text}</p>
                </div>
              </div>
            </section>
          )}

          {/* Задание */}
          <section className="task-panel" aria-label="Практическое задание">
            <div className="task-head">
              <div className="stack gap-2">
                <Badge tone={taskProgress?.done ? 'success' : 'accent'}>
                  {taskProgress?.done ? '✓ Задание выполнено' : 'Попробуй повторить'}
                </Badge>
                <h2 style={{ fontSize: 'var(--fs-h3)' }}>Домашнее задание</h2>
              </div>
              {taskProgress?.done && (
                <Button variant="secondary" size="sm" onClick={() => setTaskDone(lesson.id, false)}>
                  Снять отметку
                </Button>
              )}
            </div>
            <div className="task-body">
              <p style={{ color: 'var(--text-secondary)' }}>{lesson.task.goal}</p>

              <div>
                <p className="spec-title">Условия и ограничения</p>
                <ul className="stack gap-2 small" style={{ listStyle: 'none' }}>
                  {lesson.task.conditions.map((c, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10 }}>
                      <span className="explain-num" style={{ width: 22, height: 22, fontSize: '0.65rem' }}>{i + 1}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="spec-title">Критерии самопроверки</p>
                <ul className="stack gap-2 small" style={{ listStyle: 'none' }}>
                  {lesson.task.criteria.map((c, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10 }}>
                      <span style={{ color: 'var(--accent)' }} aria-hidden="true">◆</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button variant="secondary" size="sm" onClick={() => setHintOpen((v) => !v)} aria-expanded={hintOpen}>
                  {hintOpen ? 'Скрыть подсказку' : 'Показать подсказку'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSolutionOpen((v) => !v)} aria-expanded={solutionOpen}>
                  {solutionOpen ? 'Скрыть пример решения' : 'Показать пример решения'}
                </Button>
              </div>

              <Reveal open={hintOpen}>
                <div className="card card-pad" style={{ background: 'var(--warning-soft)', border: '1px solid rgba(217,122,8,0.25)' }}>
                  <b className="small">Подсказка</b>
                  <p className="small" style={{ marginTop: 6, color: 'var(--text-secondary)' }}>{lesson.task.hint}</p>
                </div>
              </Reveal>

              <Reveal open={solutionOpen}>
                <div className="card card-pad" style={{ background: 'var(--success-soft)', border: '1px solid rgba(35,165,90,0.25)' }}>
                  <b className="small">Эталонный вариант</b>
                  <p className="small" style={{ marginTop: 6, color: 'var(--text-secondary)' }}>{lesson.task.example}</p>
                </div>
              </Reveal>

              <div>
                <p className="spec-title">Чек-лист «Я повторил»</p>
                <div className="stack gap-1">
                  {lesson.task.checklist.map((label, i) => (
                    <label key={i} className="check-item">
                      <input type="checkbox" checked={checklist[i] ?? false} onChange={() => handleChecklist(i)} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                {taskProgress?.done ? (
                  <span className="badge badge-success">Задание отмечено выполненным</span>
                ) : (
                  <Button
                    onClick={() => setTaskDone(lesson.id, true)}
                    variant={allChecked ? 'primary' : 'secondary'}
                    title={allChecked ? 'Отметить задание выполненным' : 'Чек-лист поможет убедиться, что всё готово'}
                  >
                    Отметить задание выполненным
                  </Button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Сайдбар */}
        <aside className="lesson-side" aria-label="Материалы урока">
          <div className="card card-pad side-card">
            <p className="spec-title">Параметры движения</p>
            <dl className="stack gap-2">
              {lesson.specs.map((s, i) => (
                <div key={i} className="spec-item" style={{ padding: '10px 12px' }}>
                  <dt className="micro muted">{s.label}</dt>
                  <dd className="small" style={{ fontWeight: 700 }}>{s.value}</dd>
                  {s.note && <dd className="micro muted" style={{ fontWeight: 400 }}>{s.note}</dd>}
                </div>
              ))}
            </dl>
          </div>

          <div className="card card-pad side-card">
            <p className="spec-title">Завершение</p>
            <div className="stack gap-3">
              {status === 'completed' ? (
                <div className="stack gap-2">
                  <span className="badge badge-success" style={{ alignSelf: 'flex-start' }}>✓ Урок завершён</span>
                  <p className="micro muted">Можно вернуться и перечитать материал или отменить отметку.</p>
                  <Button variant="secondary" size="sm" onClick={() => setLessonCompleted(lesson.id, false)}>
                    Отменить завершение
                  </Button>
                </div>
              ) : (
                <>
                  <p className="small muted">
                    Демо изучено, задание разобрано? Отметьте урок — прогресс сохранится в вашем аккаунте.
                  </p>
                  <Button onClick={() => setConfirmOpen(true)}>Отметить урок завершённым</Button>
                </>
              )}
            </div>
          </div>

          <div className="card card-pad side-card">
            <p className="spec-title">Демо этого урока</p>
            <p className="small" style={{ color: 'var(--text-secondary)' }}>{demoTitle(lesson.demoId)}</p>
          </div>
        </aside>
      </div>

      {/* Навигация между уроками */}
      <nav className="lesson-nav-row" aria-label="Переход между уроками">
        {prev ? (
          <Link to={`/lesson/${prev.id}`} className="card card-hover card-pad lesson-nav-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <span className="micro muted">← Предыдущий · № {prev.globalNumber}</span>
            <p className="small" style={{ fontWeight: 600, marginTop: 6 }}>{prev.title}</p>
          </Link>
        ) : (
          <span style={{ flex: 1 }} />
        )}
        {next ? (
          <Link to={`/lesson/${next.id}`} className="card card-hover card-pad lesson-nav-card" style={{ textDecoration: 'none', color: 'inherit', textAlign: 'right' }}>
            <span className="micro muted">Следующий · № {next.globalNumber} →</span>
            <p className="small" style={{ fontWeight: 600, marginTop: 6 }}>{next.title}</p>
          </Link>
        ) : (
          <Link to="/progress" className="card card-hover card-pad lesson-nav-card" style={{ textDecoration: 'none', color: 'inherit', textAlign: 'right' }}>
            <span className="micro muted">Курс пройден →</span>
            <p className="small" style={{ fontWeight: 600, marginTop: 6 }}>Посмотреть прогресс</p>
          </Link>
        )}
      </nav>

      {/* Подтверждение завершения */}
      {confirmOpen && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setConfirmOpen(false)} role="dialog" aria-modal="true" aria-label="Завершение урока">
          <div className="modal-panel">
            <h3 style={{ marginBottom: 10 }}>Отметить урок завершённым?</h3>
            <p className="small muted" style={{ marginBottom: 18 }}>
              Урок «{lesson.title}» попадёт в ваш прогресс{next ? ', после чего откроем следующий урок' : ''}.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <Button variant="ghost" onClick={() => setConfirmOpen(false)}>Отмена</Button>
              <Button onClick={handleComplete}>Завершить урок</Button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
