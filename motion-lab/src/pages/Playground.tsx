/* ============================================================
   Motion Lab — страница Motion Playground.
   Интерактивная лаборатория движения: пять демо-сцен на одном
   useClock, панель параметров, режим сравнения A/B, визуальный
   таймлайн и спецификация с копируемым CSS-сниппетом.
   ============================================================ */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Card } from '../components/ui/Kit';
import { CURVE_PRESETS, getPreset } from '../demos/motion';
import { useClock, usePrefersReducedMotion } from '../demos/useClock';
import { DemoStage, PlaybackBar, Param, StageChip, StageReset } from '../demos/ui';
import {
  PLAYGROUND_DEMOS,
  PLAYGROUND_REFERENCE,
  PLAYGROUND_SCALE_DEFAULT,
  STAGGER_ROWS,
  buildSpecCss,
  type PlaygroundDemoId,
} from '../demos/playgroundDemos';

/* ---------- Локальные подписи параметров ---------- */

const SCALE_LABEL: Record<PlaygroundDemoId, string> = {
  move: 'Масштаб (scale) — в конце движения',
  card: 'Масштаб (scale) — начальный',
  stagger: 'Масштаб (scale) — начальный',
  button: 'Масштаб (scale) — при нажатии',
  pulse: 'Масштаб (scale) — пик пульса',
};

const DISTANCE_LABEL: Record<PlaygroundDemoId, string> = {
  move: 'Дистанция (distance) — путь по X',
  card: 'Дистанция (distance) — сдвиг снизу',
  stagger: 'Дистанция (distance) — сдвиг строк',
  button: '',
  pulse: '',
};

const MONO_PRE_STYLE: CSSProperties = {
  margin: 0,
  marginTop: 14,
  background: 'var(--stage-bg)',
  color: '#d9d9e3',
  border: '1px solid var(--stage-border)',
  borderRadius: 'var(--r-sm)',
  padding: '14px 16px',
  fontSize: '0.78rem',
  lineHeight: 1.55,
  fontFamily: "'SF Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
  overflowX: 'auto',
};

/* Уникальные классы страницы: сетка с колонкой параметров и таймлайн */
const PG_STYLE = `
  .pg-grid { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: var(--sp-5); align-items: start; }
  .pg-side { display: flex; flex-direction: column; gap: var(--sp-4); position: sticky; top: calc(var(--nav-h) + 16px); }
  .pg-ab-badge {
    display: inline-flex; align-items: center; justify-content: center; min-width: 26px;
    padding: 3px 10px; border-radius: var(--r-pill); font-size: var(--fs-micro); font-weight: 700;
    letter-spacing: 0.02em; background: rgba(255, 255, 255, 0.14);
    border: 1px solid rgba(255, 255, 255, 0.2); color: #fff;
  }
  .pg-ab-badge.is-b { background: rgba(138, 136, 255, 0.3); border-color: rgba(138, 136, 255, 0.6); color: #cdcaff; }
  .pg-timeline { background: var(--stage-bg); border: 1px solid var(--stage-border); border-radius: var(--r-md); padding: 16px 18px 14px; }
  .pg-track { position: relative; height: 32px; border-radius: 8px; background: rgba(255, 255, 255, 0.06); overflow: hidden; margin-top: 14px; }
  .pg-zone { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.18) 0, rgba(255, 255, 255, 0.18) 5px, transparent 5px, transparent 10px); }
  .pg-band { position: absolute; border-radius: 4px; }
  .pg-tick { position: absolute; top: 0; width: 1px; height: 6px; background: rgba(255, 255, 255, 0.3); }
  .pg-marker { position: absolute; top: 0; bottom: 0; width: 2px; background: #fff; box-shadow: 0 0 10px rgba(138, 136, 255, 0.9); transform: translateX(-50%); z-index: 2; }
  .pg-scale { display: flex; justify-content: space-between; margin-top: 6px; font-size: var(--fs-micro); color: var(--stage-muted); font-variant-numeric: tabular-nums; }
  .pg-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin-top: 12px; font-size: var(--fs-micro); color: var(--stage-muted); }
  .pg-legend-swatch { display: inline-block; width: 14px; height: 10px; border-radius: 3px; flex-shrink: 0; }
  @media (max-width: 980px) {
    .pg-grid { grid-template-columns: 1fr; }
    .pg-side { position: static; }
  }
`;

export function Playground() {
  const [demoId, setDemoId] = useState<PlaygroundDemoId>('move');
  const [duration, setDuration] = useState<number>(PLAYGROUND_REFERENCE.duration);
  const [presetId, setPresetId] = useState<string>(PLAYGROUND_REFERENCE.presetId);
  const [delay, setDelay] = useState<number>(PLAYGROUND_REFERENCE.delay);
  const [distance, setDistance] = useState<number>(PLAYGROUND_REFERENCE.distance);
  const [scale, setScale] = useState<number>(PLAYGROUND_SCALE_DEFAULT.move);
  const [abCompare, setAbCompare] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<number | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);

  const reduced = usePrefersReducedMotion();
  const meta = PLAYGROUND_DEMOS.find((d) => d.id === demoId) ?? PLAYGROUND_DEMOS[0];
  const preset = getPreset(presetId);

  /* Общая шкала таймлайна покрывает задержку; для stagger — задержки всех строк */
  const total =
    demoId === 'stagger' ? duration + delay * (STAGGER_ROWS - 1) : duration + delay;

  /* Интерактивные сцены (кнопка, пульс) играют один раз за триггер,
     остальные зациклены для наблюдения */
  const clock = useClock(total, {
    autoplay: true,
    loop: demoId !== 'button' && demoId !== 'pulse',
  });

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  /* ---------- Управление состоянием ---------- */

  const applyReference = (id: PlaygroundDemoId) => {
    setDuration(PLAYGROUND_REFERENCE.duration);
    setPresetId(PLAYGROUND_REFERENCE.presetId);
    setDelay(PLAYGROUND_REFERENCE.delay);
    setDistance(PLAYGROUND_REFERENCE.distance);
    setScale(PLAYGROUND_SCALE_DEFAULT[id]);
  };

  const handleDemoChange = (id: PlaygroundDemoId) => {
    setDemoId(id);
    applyReference(id);
    setAbCompare(false);
    clock.replay();
  };

  const handleReset = () => {
    applyReference(demoId);
    clock.replay();
  };

  /* ---------- Спецификация и копирование CSS ---------- */

  const cssCode = buildSpecCss({ demoId, duration, preset, delay, distance, scale });

  const handleCopyCss = () => {
    const flagCopied = () => {
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    };
    /* Fallback: выделить текст сниппета, чтобы его можно было скопировать вручную */
    const selectSnippet = () => {
      const pre = preRef.current;
      if (!pre) return;
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    };
    const request = navigator.clipboard?.writeText(cssCode);
    if (request) {
      request.then(flagCopied).catch(selectSnippet);
    } else {
      selectSnippet();
    }
  };

  /* ---------- Таймлайн: зоны задержки и фазы анимации ---------- */

  const delayZones =
    demoId === 'stagger'
      ? Array.from({ length: STAGGER_ROWS }, (_, i) => ({
          left: ((i * delay) / total) * 100,
          width: (delay / total) * 100,
        }))
      : [{ left: 0, width: (delay / total) * 100 }];

  const bands =
    demoId === 'stagger'
      ? Array.from({ length: STAGGER_ROWS }, (_, i) => ({
          left: ((i * delay) / total) * 100,
          width: (duration / total) * 100,
          top: 3 + i * 6.5,
          height: 5,
          alpha: 0.3 + i * 0.12,
        }))
      : [{ left: (delay / total) * 100, width: (duration / total) * 100, top: 5, height: 22, alpha: 0.4 }];

  const Scene = meta.Scene;
  const showDistance = demoId === 'move' || demoId === 'card' || demoId === 'stagger';

  return (
    <section className="container" style={{ paddingTop: 'var(--sp-7)', paddingBottom: 'var(--sp-8)' }}>
      <style>{PG_STYLE}</style>

      {/* Шапка страницы */}
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="hero-kicker" style={{ marginBottom: 0 }}>
            Motion Playground
          </span>
          {reduced && (
            <span className="badge badge-warning" title="Системная настройка уменьшения движения включена">
              Reduced motion активен
            </span>
          )}
        </div>
        <h1 style={{ fontSize: 'var(--fs-h1)', margin: 'var(--sp-4) 0 var(--sp-2)' }}>Лаборатория движения</h1>
        <p className="muted" style={{ maxWidth: 680, marginBottom: 'var(--sp-6)' }}>
          Настройте длительность, кривую, задержку и дистанцию — сцена отреагирует мгновенно.
          Сравните свой вариант с эталоном в режиме A/B, изучите таймлайн и заберите готовый CSS.
        </p>
      </header>

      <div className="pg-grid">
        {/* Левая колонка: выбор демо, сцена, таймлайн */}
        <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
          <div className="tabs" role="tablist" aria-label="Выбор демонстрации">
            {PLAYGROUND_DEMOS.map((d) => (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={d.id === demoId}
                className={`tab${d.id === demoId ? ' is-active' : ''}`}
                onClick={() => handleDemoChange(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: 0 }}>
            {meta.description}
          </p>

          <div className="demo-card">
            <DemoStage
              caption={meta.label}
              hint={abCompare ? 'A — эталонные настройки · B — текущие параметры' : meta.hint}
              label={`Сцена: ${meta.label}`}
            >
              <Scene
                t={clock.t}
                duration={duration}
                preset={preset}
                delay={delay}
                distance={distance}
                scale={scale}
                ab={abCompare}
                onTrigger={clock.replay}
              />
            </DemoStage>
            <PlaybackBar
              clock={clock}
              extra={
                <>
                  <StageChip
                    on={abCompare}
                    onClick={() => setAbCompare((v) => !v)}
                    title="Показать на сцене эталонный вариант A и текущие настройки B"
                  >
                    Сравнение A/B
                  </StageChip>
                  <StageReset onClick={handleReset} label="Reset" />
                </>
              }
            />
          </div>

          {/* Визуальный таймлайн */}
          <div className="pg-timeline">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <p className="spec-title" style={{ marginBottom: 0 }}>
                Таймлайн
              </p>
              <span className="stage-readout" style={{ textAlign: 'right' }}>
                t = {(clock.t / 1000).toFixed(2)} с · прогресс {(clock.progress * 100).toFixed(0)}% · кривая{' '}
                {preset.label} · duration {Math.round(duration)} мс · delay {Math.round(delay)} мс
              </span>
            </div>
            <div
              className="pg-track"
              role="img"
              aria-label={`Таймлайн анимации: шкала 0–100%, зона задержки заштрихована, текущее время ${(
                clock.progress * 100
              ).toFixed(0)}%`}
            >
              {delayZones.map(
                (z, i) =>
                  z.width > 0.05 && (
                    <div
                      key={`zone-${i}`}
                      className="pg-zone"
                      style={{ left: `${z.left}%`, width: `${z.width}%` }}
                    />
                  )
              )}
              {bands.map((b, i) => (
                <div
                  key={`band-${i}`}
                  className="pg-band"
                  style={{
                    left: `${b.left}%`,
                    width: `${b.width}%`,
                    top: b.top,
                    height: b.height,
                    background: `rgba(138, 136, 255, ${b.alpha})`,
                  }}
                />
              ))}
              {Array.from({ length: 11 }, (_, i) => (
                <span key={`tick-${i}`} className="pg-tick" style={{ left: `${i * 10}%` }} />
              ))}
              <div className="pg-marker" style={{ left: `${clock.progress * 100}%` }} />
            </div>
            <div className="pg-scale" aria-hidden="true">
              <span>0%</span>
              <span>20%</span>
              <span>40%</span>
              <span>60%</span>
              <span>80%</span>
              <span>100%</span>
            </div>
            <div className="pg-legend">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span
                  className="pg-legend-swatch"
                  style={{
                    background:
                      'repeating-linear-gradient(45deg, rgba(255,255,255,0.18) 0, rgba(255,255,255,0.18) 3px, transparent 3px, transparent 6px)',
                  }}
                />
                Задержка (delay)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="pg-legend-swatch" style={{ background: 'rgba(138, 136, 255, 0.45)' }} />
                Фаза анимации (duration)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="pg-legend-swatch" style={{ width: 2, height: 12, background: '#fff' }} />
                Текущее время
              </span>
              {demoId === 'stagger' && <span>Одна полоса — одна строка списка</span>}
            </div>
          </div>
        </div>

        {/* Правая колонка: параметры и спецификация */}
        <aside className="pg-side" aria-label="Параметры и спецификация">
          <Card>
            <p className="spec-title">Параметры</p>
            <div className="stack gap-3">
              <Param
                label="Длительность (duration)"
                value={duration}
                min={100}
                max={1200}
                step={10}
                onChange={setDuration}
                format={(v) => `${Math.round(v)} мс`}
              />
              <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span className="param-head">
                  <span>Кривая (easing)</span>
                  <b>{preset.label}</b>
                </span>
                <select
                  className="select"
                  style={{ width: '100%' }}
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                  aria-label="Кривая easing"
                >
                  {CURVE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <span className="micro muted" style={{ lineHeight: 1.45 }}>
                  {preset.note}
                </span>
              </label>
              <Param
                label={demoId === 'stagger' ? 'Задержка (delay) — шаг stagger' : 'Задержка (delay)'}
                value={delay}
                min={0}
                max={400}
                step={10}
                onChange={setDelay}
                format={(v) => `${Math.round(v)} мс`}
              />
              {showDistance && (
                <Param
                  label={DISTANCE_LABEL[demoId]}
                  value={distance}
                  min={0}
                  max={160}
                  step={2}
                  onChange={setDistance}
                  format={(v) => `${Math.round(v)} px`}
                />
              )}
              <Param
                label={SCALE_LABEL[demoId]}
                value={scale}
                min={0.5}
                max={1.3}
                step={0.01}
                onChange={setScale}
                format={(v) => v.toFixed(2)}
              />
            </div>
          </Card>

          <Card>
            <p className="spec-title">Спецификация</p>
            <dl className="spec-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="spec-item">
                <dt>Кривая</dt>
                <dd>{preset.label}</dd>
              </div>
              <div className="spec-item">
                <dt>cubic-bezier</dt>
                <dd>({preset.bezier.join(', ')})</dd>
              </div>
              <div className="spec-item">
                <dt>Duration</dt>
                <dd>{Math.round(duration)} мс</dd>
              </div>
              <div className="spec-item">
                <dt>Delay</dt>
                <dd>
                  {Math.round(delay)} мс{demoId === 'stagger' ? ' · шаг' : ''}
                </dd>
              </div>
              <div className="spec-item">
                <dt>Общая шкала таймлайна</dt>
                <dd>{Math.round(total)} мс</dd>
              </div>
            </dl>
            <pre ref={preRef} aria-label="CSS-код текущей анимации" style={MONO_PRE_STYLE}>
              {cssCode}
            </pre>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button
                type="button"
                className={`btn ${copied ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '10px 18px', fontSize: 'var(--fs-small)' }}
                onClick={handleCopyCss}
                aria-label="Скопировать CSS-код анимации в буфер обмена"
              >
                {copied ? 'Скопировано' : 'Скопировать CSS'}
              </button>
            </div>
          </Card>
        </aside>
      </div>
    </section>
  );
}
