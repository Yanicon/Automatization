/* ============================================================
   Motion Lab — Тема 2: Кривые и скорость. Демо-компоненты.
   Одна переиспользуемая «лаборатория кривых» (CurveLab):
   график cubic-bezier с сеткой и ручками, маркер на кривой,
   движущийся объект и линейка времени на useClock.
   Пять экспортов отличаются пресетом по умолчанию,
   длительностью и подписями-акцентами урока.
   ============================================================ */

import { useMemo, useState } from 'react';
import { useClock, usePrefersReducedMotion } from './useClock';
import { DemoStage, PlaybackBar, Param, Segmented, Ball } from './ui';
import { type CurvePreset, type EasingFn, CURVE_PRESETS, getPreset, easeOutBack, sec } from './motion';

/* ---------- Геометрия графика ---------- */

const GRAPH_W = 330;
const GRAPH_H = 224;
const PAD = { left: 40, right: 16, top: 16, bottom: 34 };
const INNER_W = GRAPH_W - PAD.left - PAD.right;
const INNER_H = GRAPH_H - PAD.top - PAD.bottom;

/* Коэффициент «чрезмерного» bounce относительно умеренного overshoot */
const EXCESSIVE_FACTOR = 2.6;
/* Запас позиции на треке сравнения: максимальный учтённый прогресс (с перелётом) */
const TRACK_MAX = 1.6;

const CURVE_OPTIONS = CURVE_PRESETS.map((p) => ({ value: p.id, label: p.label }));

/* Человекочитаемый характер каждой кривой из каталога */
const CURVE_SIGNATURES: Record<string, string> = {
  linear: 'постоянная скорость от старта до финиша',
  'ease-in': 'медленный старт → резкий разгон → жёсткая остановка',
  'ease-out': 'резкий старт → торможение → плавная остановка',
  'ease-in-out': 'медленный старт → разгон в середине → плавная остановка',
  gentle: 'мягкий разгон → плавная остановка без акцентов',
  spring: 'быстрый старт → перелёт цели → упругий возврат',
};

/* ---------- Помощники ---------- */

/** Полилиния кривой в координатах SVG: x — время, y — прогресс */
function buildCurvePath(fn: EasingFn, yMax: number): string {
  const xAt = (x: number) => PAD.left + x * INNER_W;
  const yAt = (y: number) => PAD.top + (1 - y / yMax) * INNER_H;
  const pts: string[] = [];
  for (let i = 0; i <= 72; i++) {
    const x = i / 72;
    pts.push(`${xAt(x).toFixed(2)},${yAt(fn(x)).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')}`;
}

/** Пик кривой над целью в процентах: 0 — перелёта нет */
function peakOver(fn: EasingFn): number {
  let m = 1;
  for (let i = 0; i <= 96; i++) {
    const y = fn(i / 96);
    if (y > m) m = y;
  }
  return Math.round((m - 1) * 100);
}

/* ---------- График кривой ---------- */

interface CurveGraphProps {
  preset: CurvePreset;
  /** Текущее время 0..1 — движется по оси X линейно */
  time: number;
  /** Дополнительная кривая для сравнения (пунктир) */
  ghostFn?: EasingFn;
}

function CurveGraph({ preset, time, ghostFn }: CurveGraphProps) {
  // Верх шкалы: с запасом над пиком кривой и над вынесенными ручками безье
  const yMax = useMemo(() => {
    let max = 1.02;
    const scan = (fn: EasingFn) => {
      for (let i = 0; i <= 96; i++) {
        const y = fn(i / 96);
        if (y > max) max = y;
      }
    };
    scan(preset.fn);
    if (ghostFn) scan(ghostFn);
    max = Math.max(max, preset.bezier[1], preset.bezier[3]);
    return max + 0.08;
  }, [preset, ghostFn]);

  const mainPath = useMemo(() => buildCurvePath(preset.fn, yMax), [preset, yMax]);
  const ghostPath = useMemo(() => (ghostFn ? buildCurvePath(ghostFn, yMax) : ''), [ghostFn, yMax]);

  const xAt = (x: number) => PAD.left + x * INNER_W;
  const yAt = (y: number) => PAD.top + (1 - y / yMax) * INNER_H;

  const [p1x, p1y, p2x, p2y] = preset.bezier;
  const axisY = GRAPH_H - PAD.bottom;
  const mx = xAt(time);
  const my = yAt(preset.fn(time));

  const yGrid: number[] = [];
  for (let i = 1; i <= Math.floor(yMax / 0.5); i++) yGrid.push(i * 0.5);
  const yLabels = [0, 1, 1.5].filter((v) => v <= yMax);

  return (
    <svg width={GRAPH_W} height={GRAPH_H} viewBox={`0 0 ${GRAPH_W} ${GRAPH_H}`} aria-hidden="true" style={{ flexShrink: 0 }}>
      {/* сетка */}
      {yGrid.map((v) => (
        <line key={`gy${v}`} className="curve-grid" x1={PAD.left} y1={yAt(v)} x2={GRAPH_W - PAD.right} y2={yAt(v)} />
      ))}
      {[0.2, 0.4, 0.6, 0.8].map((v) => (
        <line key={`gx${v}`} className="curve-grid" x1={xAt(v)} y1={PAD.top} x2={xAt(v)} y2={axisY} />
      ))}
      {/* оси */}
      <line className="curve-axis" x1={PAD.left} y1={axisY} x2={GRAPH_W - PAD.right} y2={axisY} />
      <line className="curve-axis" x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={axisY} />
      {/* ручки безье: P1 из старта, P2 из финиша */}
      <line x1={xAt(0)} y1={yAt(0)} x2={xAt(p1x)} y2={yAt(p1y)} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
      <line x1={xAt(1)} y1={yAt(1)} x2={xAt(p2x)} y2={yAt(p2y)} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
      <circle className="curve-handle" cx={xAt(p1x)} cy={yAt(p1y)} r={4} />
      <circle className="curve-handle" cx={xAt(p2x)} cy={yAt(p2y)} r={4} />
      {/* кривая сравнения (пунктир) и основная кривая */}
      {ghostPath && <path d={ghostPath} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1.6} strokeDasharray="5 5" strokeLinecap="round" />}
      <path d={mainPath} className="curve-path" />
      {/* проекции маркера на оси */}
      <line x1={mx} y1={axisY} x2={mx} y2={my} stroke="rgba(255,255,255,0.28)" strokeDasharray="3 3" />
      <line x1={PAD.left} y1={my} x2={mx} y2={my} stroke="rgba(255,255,255,0.28)" strokeDasharray="3 3" />
      {/* маркер на кривой */}
      <circle className="curve-marker" cx={mx} cy={my} r={5.5} />
      {/* подписи значений */}
      {[0, 0.5, 1].map((v) => (
        <text key={`xl${v}`} x={xAt(v)} y={axisY + 14} textAnchor="middle" fontSize={9} fill="rgba(255,255,255,0.45)">
          {v === 0 ? '0' : v === 1 ? '1' : '0.5'}
        </text>
      ))}
      {yLabels.map((v) => (
        <text key={`yl${v}`} x={PAD.left - 8} y={yAt(v) + 3} textAnchor="end" fontSize={9} fill="rgba(255,255,255,0.45)">
          {v}
        </text>
      ))}
      {/* названия осей */}
      <text x={(PAD.left + GRAPH_W - PAD.right) / 2} y={GRAPH_H - 5} textAnchor="middle" fontSize={9.5} fill="rgba(255,255,255,0.6)">Время</text>
      <text transform={`rotate(-90 12 ${PAD.top + INNER_H / 2})`} x={12} y={PAD.top + INNER_H / 2} textAnchor="middle" fontSize={9.5} fill="rgba(255,255,255,0.6)">Прогресс</text>
    </svg>
  );
}

/* ---------- Трек для сравнения пружин ---------- */

interface SpringTrackProps {
  title: string;
  fn: EasingFn;
  progress: number;
  note: string;
}

function SpringTrack({ title, fn, progress, note }: SpringTrackProps) {
  const e = fn(progress);
  const targetLeft = 6 + (1 / TRACK_MAX) * 84; // позиция метки цели (e = 1)
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ position: 'relative', height: 40 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 19, height: 2, borderRadius: 2, background: 'rgba(255,255,255,0.14)' }} />
        <div style={{ position: 'absolute', left: '6%', top: 13, width: 2, height: 14, background: 'rgba(255,255,255,0.35)' }} />
        <div style={{ position: 'absolute', left: `${targetLeft}%`, top: 13, width: 2, height: 14, background: 'rgba(255,255,255,0.55)' }} />
        <div className="stage-box" style={{ position: 'absolute', left: `${6 + (e / TRACK_MAX) * 84}%`, top: 20, transform: 'translate(-50%, -50%)' }}>
          <Ball size={30} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 2 }}>
        <span className="stage-readout" style={{ color: 'var(--stage-text)' }}>{title}</span>
        <span className="stage-readout">{note}</span>
      </div>
    </div>
  );
}

/* ---------- Лаборатория кривых ---------- */

interface CurveLabProps {
  /** Пресет по умолчанию: id из CURVE_PRESETS */
  defaultPresetId: string;
  /** Длительность по умолчанию, мс */
  defaultDuration: number;
  /** Подпись сцены */
  caption: string;
  /** Подсказка внизу сцены */
  hint: string;
  /** aria-метка сцены */
  stageLabel: string;
  /** Режим пружины: сравнение умеренного и чрезмерного перелёта */
  springCompare?: boolean;
}

function CurveLab({ defaultPresetId, defaultDuration, caption, hint, stageLabel, springCompare = false }: CurveLabProps) {
  const [presetId, setPresetId] = useState(defaultPresetId);
  const [duration, setDuration] = useState(defaultDuration);
  const [overshoot, setOvershoot] = useState(1.7);
  const clock = useClock(duration, { autoplay: true, loop: true });
  const reduced = usePrefersReducedMotion();

  const preset = getPreset(presetId);
  const eased = preset.fn(clock.progress);

  // Ползунок управляет обеими кривыми сравнения сразу.
  // При reduced motion чрезмерный вариант гасится до умеренного — движение без излишеств.
  const moderateFn = useMemo(() => easeOutBack(overshoot), [overshoot]);
  const excessiveFn = useMemo(
    () => easeOutBack(reduced ? overshoot : overshoot * EXCESSIVE_FACTOR),
    [overshoot, reduced]
  );

  return (
    <div className="demo-card">
      <DemoStage caption={caption} hint={hint} tall label={stageLabel}>
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            padding: '30px 26px 66px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 22, flex: 1, minHeight: 0 }}>
            <CurveGraph preset={preset} time={clock.progress} ghostFn={springCompare ? excessiveFn : undefined} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
              <span className="stage-readout">Движение объекта · позиция = кривая(время)</span>
              {/* Рельс объекта: старт, цель и шар, позиция которого = preset.fn(clock.progress) */}
              <div style={{ position: 'relative', height: 52 }}>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 25, height: 2, borderRadius: 2, background: 'rgba(255,255,255,0.14)' }} />
                <div style={{ position: 'absolute', left: '8%', top: 19, width: 2, height: 14, background: 'rgba(255,255,255,0.35)' }} />
                <div style={{ position: 'absolute', left: '86%', top: 19, width: 2, height: 14, background: 'rgba(255,255,255,0.35)' }} />
                <div className="stage-box" style={{ position: 'absolute', left: `${8 + eased * 78}%`, top: 26, transform: 'translate(-50%, -50%)' }}>
                  <Ball size={40} />
                </div>
                <span className="stage-readout" style={{ position: 'absolute', right: 0, top: 0 }}>
                  прогресс {(eased * 100).toFixed(0)}%
                </span>
              </div>
              {/* Панель технической спецификации */}
              <div className="stage-card" style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: '12px 16px' }}>
                <span className="stage-readout" style={{ color: 'var(--stage-text)', fontWeight: 600 }}>
                  {preset.label} · cubic-bezier({preset.bezier.join(', ')})
                </span>
                <span className="stage-readout">{CURVE_SIGNATURES[presetId] ?? 'нестандартная кривая'}</span>
                <span className="stage-readout" style={{ opacity: 0.75 }}>{preset.note}</span>
              </div>
            </div>
          </div>
          {/* Сравнение пружин (урок 5): ползунок управляет обеими сразу */}
          {springCompare && (
            <div style={{ display: 'flex', gap: 22 }}>
              <SpringTrack
                title="Уместный перелёт"
                fn={moderateFn}
                progress={clock.progress}
                note={`overshoot ×${overshoot.toFixed(2)} · пик +${peakOver(moderateFn)}%`}
              />
              <SpringTrack
                title="Чрезмерный bounce"
                fn={excessiveFn}
                progress={clock.progress}
                note={`overshoot ×${(overshoot * EXCESSIVE_FACTOR).toFixed(2)} · пик +${peakOver(excessiveFn)}%`}
              />
            </div>
          )}
          {/* Линейка времени: бегунок движется по времени линейно */}
          <div style={{ position: 'absolute', left: 26, right: 26, bottom: 40 }}>
            <div style={{ position: 'relative', height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.14)' }}>
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${clock.progress * 100}%`,
                  background: '#8a88ff',
                  borderRadius: 4,
                }}
              />
              {[20, 40, 60, 80].map((p) => (
                <span key={p} style={{ position: 'absolute', left: `${p}%`, top: -5, width: 1.5, height: 14, background: 'rgba(255,255,255,0.22)' }} />
              ))}
              <span
                style={{
                  position: 'absolute',
                  left: `${clock.progress * 100}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  background: '#fff',
                  boxShadow: '0 0 8px rgba(138, 136, 255, 0.9)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 7 }}>
              <span className="stage-readout">Время {sec(clock.t)} из {sec(clock.duration)}</span>
              <span className="stage-readout">линейка времени · бегунок движется равномерно</span>
            </div>
          </div>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры лаборатории кривых">
        <PlaybackBar clock={clock} />
        <span className="micro muted">Кривая</span>
        <Segmented ariaLabel="Кривая" options={CURVE_OPTIONS} value={presetId} onChange={setPresetId} />
        <Param
          label="Длительность"
          value={duration}
          min={150}
          max={1200}
          step={10}
          onChange={setDuration}
          format={(v) => `${Math.round(v)} мс`}
          style={{ minWidth: 160, maxWidth: 220 }}
        />
        {springCompare && (
          <Param
            label="Overshoot (упругость)"
            value={overshoot}
            min={1}
            max={2}
            step={0.05}
            onChange={setOvershoot}
            format={(v) => `×${v.toFixed(2)}`}
            style={{ minWidth: 160, maxWidth: 220 }}
          />
        )}
      </div>
    </div>
  );
}

/* ---------- Экспорты темы 2 ---------- */

/* 2.1 Linear — постоянная скорость */

export function DemoT2Linear() {
  return (
    <CurveLab
      defaultPresetId="linear"
      defaultDuration={700}
      caption="Постоянная скорость · linear"
      hint="Равные отрезки за равное время: переключайте кривые и сравнивайте поведение объекта"
      stageLabel="Лаборатория кривых: линейная кривая, постоянная скорость объекта"
    />
  );
}

/* 2.2 Ease In — разгон */

export function DemoT2EaseIn() {
  return (
    <CurveLab
      defaultPresetId="ease-in"
      defaultDuration={800}
      caption="Разгон · ease-in"
      hint="Объект «вязнет» на старте и стремительно уходит к финишу"
      stageLabel="Лаборатория кривых: ease-in, разгон движения"
    />
  );
}

/* 2.3 Ease Out — замедление к остановке */

export function DemoT2EaseOut() {
  return (
    <CurveLab
      defaultPresetId="ease-out"
      defaultDuration={600}
      caption="Мягкая остановка · ease-out"
      hint="Быстрый приход и длинное торможение: проследите за последними процентами пути"
      stageLabel="Лаборатория кривых: ease-out, замедление к остановке"
    />
  );
}

/* 2.4 Ease In Out — плавный старт и финиш */

export function DemoT2EaseInOut() {
  return (
    <CurveLab
      defaultPresetId="ease-in-out"
      defaultDuration={800}
      caption="Плавный старт и финиш · ease-in-out"
      hint="Симметричная S-кривая: элемент и уходит со своего места, и приходит на новое без рывков"
      stageLabel="Лаборатория кривых: ease-in-out, плавные старт и финиш"
    />
  );
}

/* 2.5 Spring — упругость и перелёт */

export function DemoT2Spring() {
  return (
    <CurveLab
      defaultPresetId="spring"
      defaultDuration={700}
      caption="Упругость и перелёт · spring"
      hint="Ползунок управляет обеими кривыми сравнения: уместный перелёт против чрезмерного bounce"
      stageLabel="Лаборатория кривых: spring, упругий feedback с перелётом цели"
      springCompare
    />
  );
}
