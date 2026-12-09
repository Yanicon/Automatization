/* ============================================================
   Motion Lab — Motion Playground: демо-сцены лаборатории.
   Каждая сцена — чистая функция от времени общего таймлайна:
   t (мс) приходит из единого useClock страницы, параметры —
   из панели управления. В режиме A/B сцена рисует пару:
   A — эталонные настройки, B — текущие параметры пользователя.
   ============================================================ */

import { type ComponentType } from 'react';
import { getPreset, itemProgress, type CurvePreset } from './motion';

/* ---------- Типы ---------- */

export type PlaygroundDemoId = 'move' | 'card' | 'stagger' | 'button' | 'pulse';

/** Набор параметров одного варианта анимации (A или B) */
export interface PlaygroundVariant {
  duration: number;
  preset: CurvePreset;
  delay: number;
  distance: number;
  scale: number;
}

export interface PlaygroundSceneProps {
  /** Время общего таймлайна страницы, мс */
  t: number;
  /** Длительность анимации, мс (вариант B) */
  duration: number;
  /** Кривая (вариант B) */
  preset: CurvePreset;
  /** Задержка, мс; для stagger — шаг между строками (вариант B) */
  delay: number;
  /** Дистанция смещения, px (вариант B) */
  distance: number;
  /** Масштаб: семантика зависит от сцены (вариант B) */
  scale: number;
  /** Режим сравнения A/B */
  ab: boolean;
  /** Триггер интерактивных сцен: нажатие кнопки, пульс иконки */
  onTrigger?: () => void;
}

/* ---------- Эталонные настройки (вариант A и значения Reset) ---------- */

export const PLAYGROUND_REFERENCE = {
  duration: 500,
  presetId: 'ease-out',
  delay: 0,
  distance: 24,
} as const;

/**
 * Эталонное значение масштаба для каждой сцены.
 * scale применяется «где уместно», поэтому у каждой демки своё значение:
 * оно же является значением по умолчанию при Reset и в варианте A.
 */
export const PLAYGROUND_SCALE_DEFAULT: Record<PlaygroundDemoId, number> = {
  move: 1, // блок движется без изменения размера
  card: 0.96, // карточка входит из scale 0.96 → 1
  stagger: 0.96, // строки входят из scale 0.96 → 1
  button: 0.94, // сжатие кнопки при нажатии
  pulse: 1.18, // пиковый масштаб пульса
};

/** Число строк в stagger-сцене */
export const STAGGER_ROWS = 4;

/** Эталонный вариант A для указанной сцены */
export function referenceVariant(demoId: PlaygroundDemoId): PlaygroundVariant {
  return {
    duration: PLAYGROUND_REFERENCE.duration,
    preset: getPreset(PLAYGROUND_REFERENCE.presetId),
    delay: PLAYGROUND_REFERENCE.delay,
    distance: PLAYGROUND_REFERENCE.distance,
    scale: PLAYGROUND_SCALE_DEFAULT[demoId],
  };
}

/* ---------- Общие помощники сцен ---------- */

interface LayoutItem {
  label: 'A' | 'B' | null;
  v: PlaygroundVariant;
}

function layoutVariants(ab: boolean, demoId: PlaygroundDemoId, user: PlaygroundVariant): LayoutItem[] {
  return ab
    ? [
        { label: 'A', v: referenceVariant(demoId) },
        { label: 'B', v: user },
      ]
    : [{ label: null, v: user }];
}

function userVariant(props: PlaygroundSceneProps): PlaygroundVariant {
  return {
    duration: props.duration,
    preset: props.preset,
    delay: props.delay,
    distance: props.distance,
    scale: props.scale,
  };
}

function AbBadge({ label }: { label: 'A' | 'B' | null }) {
  if (!label) return null;
  return <span className={`pg-ab-badge${label === 'B' ? ' is-b' : ''}`}>{label}</span>;
}

/* ---------- 1. Перемещение блока: позиция X по кривой ---------- */

function MoveLane({ label, t, v }: { label: 'A' | 'B' | null; t: number; v: PlaygroundVariant }) {
  const p = itemProgress(t, v.delay, v.duration, v.preset.fn);
  const size = 52;
  const startX = 18;
  const dist = Math.max(v.distance, 0);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 78 }}>
      <AbBadge label={label} />
      <div style={{ position: 'relative', flex: 1, height: size, minWidth: 0 }}>
        {/* путь */}
        <div
          style={{
            position: 'absolute',
            left: startX + size,
            top: '50%',
            width: dist,
            height: 2,
            transform: 'translateY(-50%)',
            background: 'rgba(255, 255, 255, 0.16)',
          }}
        />
        {/* целевая позиция */}
        <div
          style={{
            position: 'absolute',
            left: startX + dist,
            top: '50%',
            width: size,
            height: size,
            transform: 'translateY(-50%)',
            border: '1.5px dashed rgba(255, 255, 255, 0.3)',
            borderRadius: 14,
          }}
        />
        {/* блок */}
        <div
          className="stage-box"
          style={{
            position: 'absolute',
            left: startX,
            top: '50%',
            width: size,
            height: size,
            transform: `translateY(-50%) translateX(${p * dist}px) scale(${1 + (v.scale - 1) * p})`,
            borderRadius: 14,
            background: 'linear-gradient(145deg, #8a88ff, #64d2ff)',
            boxShadow: '0 10px 26px rgba(94, 92, 230, 0.45)',
          }}
        />
      </div>
    </div>
  );
}

function MoveScene(props: PlaygroundSceneProps) {
  const list = layoutVariants(props.ab, 'move', userVariant(props));
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: props.ab ? 14 : 0,
        padding: '0 26px',
      }}
    >
      {list.map(({ label, v }) => (
        <MoveLane key={label ?? 'single'} label={label} t={props.t} v={v} />
      ))}
    </div>
  );
}

/* ---------- 2. Появление карточки: opacity + translateY + scale ---------- */

function CardUnit({ label, t, v }: { label: 'A' | 'B' | null; t: number; v: PlaygroundVariant }) {
  const p = itemProgress(t, v.delay, v.duration, v.preset.fn);
  const dy = (1 - p) * Math.max(v.distance, 0);
  const sc = v.scale + (1 - v.scale) * p;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <AbBadge label={label} />
      <div style={{ position: 'relative', width: 'min(216px, 42vw)', height: 128 }}>
        {/* финальное положение */}
        <div style={{ position: 'absolute', inset: 0, border: '1.5px dashed rgba(255, 255, 255, 0.28)', borderRadius: 16 }} />
        <div
          className="stage-box stage-card"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 16,
            padding: '16px 18px',
            background: 'linear-gradient(150deg, rgba(138, 136, 255, 0.3), rgba(100, 210, 255, 0.14))',
            border: '1px solid rgba(138, 136, 255, 0.55)',
            color: 'var(--stage-text)',
            opacity: p,
            transform: `translateY(${dy}px) scale(${sc})`,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 10 }}>Карточка</div>
          <div style={{ width: '76%', height: 8, borderRadius: 4, background: 'rgba(255, 255, 255, 0.24)', marginBottom: 8 }} />
          <div style={{ width: '56%', height: 8, borderRadius: 4, background: 'rgba(255, 255, 255, 0.24)' }} />
        </div>
      </div>
    </div>
  );
}

function CardScene(props: PlaygroundSceneProps) {
  const list = layoutVariants(props.ab, 'card', userVariant(props));
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: props.ab ? 40 : 0,
      }}
    >
      {list.map(({ label, v }) => (
        <CardUnit key={label ?? 'single'} label={label} t={props.t} v={v} />
      ))}
    </div>
  );
}

/* ---------- 3. Stagger-список: 4 строки с задержками i × delay ---------- */

const STAGGER_BARS: Array<[number, number]> = [
  [46, 24],
  [58, 20],
  [40, 28],
  [52, 18],
];

function StaggerColumn({
  label,
  t,
  v,
  compact,
}: {
  label: 'A' | 'B' | null;
  t: number;
  v: PlaygroundVariant;
  compact: boolean;
}) {
  const rowH = compact ? 36 : 46;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: compact ? 'min(262px, 42vw)' : 'min(460px, 88%)' }}>
      <AbBadge label={label} />
      {Array.from({ length: STAGGER_ROWS }, (_, i) => {
        const p = itemProgress(t, i * v.delay, v.duration, v.preset.fn);
        const [w1, w2] = STAGGER_BARS[i % STAGGER_BARS.length];
        return (
          <div
            key={i}
            className="stage-box stage-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              height: rowH,
              padding: '0 14px',
              borderRadius: 12,
              background: 'var(--stage-surface)',
              border: '1px solid var(--stage-border)',
              opacity: p,
              transform: `translateY(${(1 - p) * Math.max(v.distance, 0)}px) scale(${v.scale + (1 - v.scale) * p})`,
            }}
          >
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#8a88ff', flexShrink: 0 }} />
            <span style={{ width: `${w1}%`, height: 7, borderRadius: 4, background: 'rgba(138, 136, 255, 0.6)' }} />
            <span style={{ width: `${w2}%`, height: 7, borderRadius: 4, background: 'rgba(255, 255, 255, 0.22)' }} />
          </div>
        );
      })}
    </div>
  );
}

function StaggerScene(props: PlaygroundSceneProps) {
  const list = layoutVariants(props.ab, 'stagger', userVariant(props));
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: props.ab ? 30 : 0,
      }}
    >
      {list.map(({ label, v }) => (
        <StaggerColumn key={label ?? 'single'} label={label} t={props.t} v={v} compact={props.ab} />
      ))}
    </div>
  );
}

/* ---------- 4. Кнопка с нажатием: интерактивный press-эффект ---------- */

function ButtonUnit({
  label,
  t,
  v,
  onTrigger,
}: {
  label: 'A' | 'B' | null;
  t: number;
  v: PlaygroundVariant;
  onTrigger?: () => void;
}) {
  // press-импульс: eased-прогресс разворачивается «колоколом» — вниз и обратно
  const pe = itemProgress(t, v.delay, v.duration, v.preset.fn);
  const beat = Math.sin(Math.PI * pe);
  const sv = 1 + (v.scale - 1) * beat;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <AbBadge label={label} />
      <button
        type="button"
        onClick={onTrigger}
        aria-label="Тестовая кнопка: нажмите, чтобы увидеть press-эффект по текущим настройкам"
        style={{
          border: 'none',
          cursor: 'pointer',
          borderRadius: 999,
          padding: '15px 30px',
          fontSize: '0.95rem',
          fontWeight: 600,
          fontFamily: 'inherit',
          color: '#fff',
          background: '#5e5ce6',
          transform: `scale(${sv})`,
          boxShadow: `0 12px 26px rgba(94, 92, 230, ${(0.45 - 0.2 * Math.max(beat, 0)).toFixed(3)})`,
          transition: 'none',
          willChange: 'transform',
        }}
      >
        Сохранить
      </button>
      <span className="stage-readout">scale {sv.toFixed(2)}</span>
    </div>
  );
}

function ButtonScene(props: PlaygroundSceneProps) {
  const list = layoutVariants(props.ab, 'button', userVariant(props));
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: props.ab ? 40 : 0,
      }}
    >
      {list.map(({ label, v }) => (
        <ButtonUnit key={label ?? 'single'} label={label} t={props.t} v={v} onTrigger={props.onTrigger} />
      ))}
    </div>
  );
}

/* ---------- 5. Пульс иконки: scale + opacity spring-импульс ---------- */

function SparkIcon() {
  return (
    <svg width="38" height="38" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.8c.3 0 .55.2.63.48l1.62 5.9a1 1 0 0 0 .7.7l5.9 1.61a.66.66 0 0 1 0 1.27l-5.9 1.62a1 1 0 0 0-.7.7l-1.62 5.9a.66.66 0 0 1-1.26 0l-1.62-5.9a1 1 0 0 0-.7-.7l-5.9-1.62a.66.66 0 0 1 0-1.27l5.9-1.61a1 1 0 0 0 .7-.7l1.62-5.9A.66.66 0 0 1 12 1.8z" />
    </svg>
  );
}

function PulseUnit({
  label,
  t,
  v,
  onTrigger,
}: {
  label: 'A' | 'B' | null;
  t: number;
  v: PlaygroundVariant;
  onTrigger?: () => void;
}) {
  const pe = itemProgress(t, v.delay, v.duration, v.preset.fn);
  const beat = Math.sin(Math.PI * pe);
  const sv = 1 + (v.scale - 1) * beat;
  const op = 0.7 + 0.3 * Math.max(beat, 0);
  const halo = Math.max(beat, 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <AbBadge label={label} />
      <button
        type="button"
        onClick={onTrigger}
        aria-label="Иконка: нажмите, чтобы запустить пульс по текущим настройкам"
        style={{
          position: 'relative',
          width: 88,
          height: 88,
          borderRadius: '50%',
          background: 'var(--stage-surface)',
          border: '1px solid var(--stage-border)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'none',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: -2,
            borderRadius: '50%',
            border: '2px solid rgba(138, 136, 255, 0.9)',
            transform: `scale(${1 + halo * 0.9})`,
            opacity: halo * 0.75,
            pointerEvents: 'none',
          }}
        />
        <span
          className="stage-box"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#8a88ff',
            transform: `scale(${sv})`,
            opacity: op,
          }}
        >
          <SparkIcon />
        </span>
      </button>
      <span className="stage-readout">
        scale {sv.toFixed(2)} · opacity {op.toFixed(2)}
      </span>
    </div>
  );
}

function PulseScene(props: PlaygroundSceneProps) {
  const list = layoutVariants(props.ab, 'pulse', userVariant(props));
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: props.ab ? 40 : 0,
      }}
    >
      {list.map(({ label, v }) => (
        <PulseUnit key={label ?? 'single'} label={label} t={props.t} v={v} onTrigger={props.onTrigger} />
      ))}
    </div>
  );
}

/* ---------- Каталог демо лаборатории ---------- */

export interface PlaygroundDemoMeta {
  id: PlaygroundDemoId;
  label: string;
  description: string;
  hint: string;
  Scene: ComponentType<PlaygroundSceneProps>;
}

export const PLAYGROUND_DEMOS: PlaygroundDemoMeta[] = [
  {
    id: 'move',
    label: 'Перемещение блока',
    description:
      'Позиция X блока интерполируется по выбранной кривой: дистанция задаёт путь, масштаб — изменение размера к концу движения.',
    hint: 'Пунктирная рамка — целевая позиция блока',
    Scene: MoveScene,
  },
  {
    id: 'card',
    label: 'Появление карточки',
    description:
      'Классический вход карточки: прозрачность, вертикальное смещение и масштаб анимируются одним переходом.',
    hint: 'Пунктир — финальное положение карточки',
    Scene: CardScene,
  },
  {
    id: 'stagger',
    label: 'Stagger-список',
    description:
      'Четыре строки появляются последовательно: строка i стартует с задержкой i × delay. Ползунок delay задаёт шаг ритма.',
    hint: 'Каждая строка ждёт i × delay, затем играет duration',
    Scene: StaggerScene,
  },
  {
    id: 'button',
    label: 'Кнопка с нажатием',
    description:
      'Интерактивное демо: нажмите кнопку — сжатие и возврат выполняются с текущими duration, easing и delay.',
    hint: 'Нажмите кнопку, чтобы повторить press-эффект',
    Scene: ButtonScene,
  },
  {
    id: 'pulse',
    label: 'Пульс иконки',
    description:
      'Пружинный импульс иконки: всплеск масштаба и прозрачности с расходящимся ореолом. Клик или Play запускают заново.',
    hint: 'Нажмите на иконку или запустите воспроизведение',
    Scene: PulseScene,
  },
];

/* ---------- Генерация CSS-спецификации ---------- */

/**
 * Реалистичный CSS-сниппет для текущих настроек (вариант B):
 * переходы — для сцен появления/перемещения, @keyframes — для press и пульса.
 */
export function buildSpecCss(input: {
  demoId: PlaygroundDemoId;
  duration: number;
  preset: CurvePreset;
  delay: number;
  distance: number;
  scale: number;
}): string {
  const { demoId, duration, preset, delay, distance, scale } = input;
  const bez = `cubic-bezier(${preset.bezier.join(', ')})`;
  const dur = Math.round(duration);
  const del = Math.round(delay);
  const n = (v: number) => `${Number(v.toFixed(2))}`;
  const dist = n(Math.max(distance, 0));

  switch (demoId) {
    case 'move':
      return `/* Перемещение блока: позиция X по кривой ${preset.label} */
.block {
  transform: translateX(0) scale(1);
  transition: transform ${dur}ms ${bez} ${del}ms;
}

.block.is-active {
  transform: translateX(${dist}px) scale(${n(scale)});
}`;

    case 'card':
      return `/* Появление карточки: opacity + translateY + scale */
.card {
  opacity: 0;
  transform: translateY(${dist}px) scale(${n(scale)});
  transition: transform ${dur}ms ${bez} ${del}ms,
    opacity ${dur}ms ${bez} ${del}ms;
}

/* transform: translateY(${dist}px) scale(${n(scale)}) → translateY(0) scale(1) */
.card.is-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
}`;

    case 'stagger': {
      const delays = Array.from({ length: STAGGER_ROWS }, (_, i) => `строка ${i}: ${i * del}ms`).join(' · ');
      return `/* Stagger-список: строка i стартует с задержкой i × ${del}ms */
.row {
  opacity: 0;
  transform: translateY(${dist}px) scale(${n(scale)});
  transition: transform ${dur}ms ${bez},
    opacity ${dur}ms ${bez};
  transition-delay: calc(var(--i) * ${del}ms);
}

/* ${delays} */
.list.is-visible .row {
  opacity: 1;
  transform: translateY(0) scale(1);
}`;
    }

    case 'button':
      return `/* Нажатие кнопки: сжатие и возврат по кривой ${preset.label} */
@keyframes press {
  0%   { transform: scale(1); }
  50%  { transform: scale(${n(scale)}); }
  100% { transform: scale(1); }
}

.button.is-pressed {
  animation: press ${dur}ms ${bez} ${del}ms both;
}`;

    case 'pulse':
      return `/* Пульс иконки: всплеск масштаба и прозрачности */
@keyframes pulse {
  0%   { transform: scale(1); opacity: 0.7; }
  50%  { transform: scale(${n(scale)}); opacity: 1; }
  100% { transform: scale(1); opacity: 0.7; }
}

.icon.is-pulsing {
  animation: pulse ${dur}ms ${bez} ${del}ms;
}

/* ореол расходится отдельным слоем: scale 1 → 1.9, opacity → 0 */`;
  }
}
