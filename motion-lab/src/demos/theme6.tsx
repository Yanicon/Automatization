/* ============================================================
   Motion Lab — Тема 6: Переходы и маршруты. Демо-компоненты.
   Мини-модели переходов внутри одной сцены: экраны, shared
   element (FLIP), модальный слой, навигация и reduced motion.
   Движение ведётся rAF-драйвером с аккуратной очисткой.
   ============================================================ */

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from './useClock';
import { DemoStage, Param, Segmented } from './ui';
import { clamp01, easeInOut, easeOut, lerp, type EasingFn } from './motion';

/* ---------- Общий rAF-драйвер переходов ---------- */

type TransitionStep = (p: number) => void;

/**
 * Проигрывает переход на requestAnimationFrame: step получает
 * easing-прогресс 0..1. Очистка rAF выполняется автоматически
 * при размонтировании и при перезапуске.
 */
function useRafTransition(): {
  run: (duration: number, step: TransitionStep, done?: () => void, ease?: EasingFn) => void;
  stop: () => void;
} {
  const rafRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stop, [stop]);

  const run = useCallback(
    (duration: number, step: TransitionStep, done?: () => void, ease: EasingFn = easeOut) => {
      stop();
      if (duration <= 0) {
        step(1);
        if (done) done();
        return;
      }
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = ease(clamp01((now - t0) / duration));
        step(p);
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          if (done) done();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [stop]
  );

  return { run, stop };
}

/* ============================================================
   6.1 Связь экранов: переход сохраняет контекст
   ============================================================ */

interface ScreenPose {
  listX: number;
  listOp: number;
  detX: number;
  detOp: number;
}

const T6_LIST_POSE: ScreenPose = { listX: 0, listOp: 1, detX: 100, detOp: 0 };
const T6_DETAIL_POSE: ScreenPose = { listX: -30, listOp: 0.9, detX: 0, detOp: 1 };

const T6_SCREEN_ITEMS = [
  {
    title: 'Дизайн-система',
    lines: ['Токены, компоненты и правила их сочетания.', 'Один источник правды для всего интерфейса.'],
  },
  {
    title: 'Анимация кнопок',
    lines: ['Hover, press и loading живут на одной кривой.', 'Отклик приходит мгновенно, без ожидания.'],
  },
  {
    title: 'Переходы',
    lines: ['Экраны связаны движением, а не сменой кадров.', 'Всегда понятно, откуда пришёл пользователь.'],
  },
] as const;

export function DemoT6Screens() {
  const [screen, setScreen] = useState<'list' | 'detail'>('list');
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<'keep' | 'hard'>('keep');
  const [duration, setDuration] = useState(280);
  const [hdrOn, setHdrOn] = useState(true);

  const { run, stop } = useRafTransition();
  const listRef = useRef<HTMLDivElement | null>(null);
  const detRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<ScreenPose>({ ...T6_LIST_POSE });
  const timerRef = useRef<number | null>(null);

  const applyPose = useCallback(() => {
    const p = poseRef.current;
    if (listRef.current) {
      listRef.current.style.transform = `translateX(${p.listX}%)`;
      listRef.current.style.opacity = String(p.listOp);
    }
    if (detRef.current) {
      detRef.current.style.transform = `translateX(${p.detX}%)`;
      detRef.current.style.opacity = String(p.detOp);
    }
  }, []);

  useLayoutEffect(() => {
    applyPose();
  }, [applyPose]);

  useEffect(
    () => () => {
      stop();
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [stop]
  );

  const animatePose = (target: ScreenPose) => {
    const from = { ...poseRef.current };
    run(
      duration,
      (p) => {
        const s = poseRef.current;
        s.listX = lerp(from.listX, target.listX, p);
        s.listOp = lerp(from.listOp, target.listOp, p);
        s.detX = lerp(from.detX, target.detX, p);
        s.detOp = lerp(from.detOp, target.detOp, p);
        applyPose();
      },
      undefined,
      easeOut
    );
  };

  // Антипример: мгновенная смена, шапка «мигает» — исчезает и появляется заново
  const hardSwap = (to: 'list' | 'detail') => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setHdrOn(false);
    Object.assign(poseRef.current, to === 'detail' ? T6_DETAIL_POSE : T6_LIST_POSE);
    applyPose();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setHdrOn(true);
    }, 90);
  };

  const openItem = (id: number) => {
    setSelected(id);
    if (mode === 'hard') {
      setScreen('detail');
      hardSwap('detail');
      return;
    }
    setScreen('detail');
    animatePose(T6_DETAIL_POSE);
  };

  const goBack = () => {
    if (mode === 'hard') {
      setScreen('list');
      hardSwap('list');
      return;
    }
    setScreen('list');
    animatePose(T6_LIST_POSE);
  };

  const changeMode = (m: 'keep' | 'hard') => {
    setMode(m);
    setHdrOn(true);
    stop();
    Object.assign(poseRef.current, screen === 'detail' ? T6_DETAIL_POSE : T6_LIST_POSE);
    applyPose();
  };

  const item = T6_SCREEN_ITEMS[selected];
  const isKeep = mode === 'keep';

  return (
    <div className="demo-card">
      <DemoStage
        caption="Список → детали: шапка сохраняется"
        tall
        label="Переход от списка к деталям внутри мини-экрана"
        hint={isKeep ? 'Переход 200–350 мс: ни пустого кадра, ни мгновенной смены' : 'Антипример: шапка исчезает и появляется заново'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div className="mini-screen" style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              className="mini-screen-header"
              key={isKeep ? 'hdr-keep' : `hdr-${screen}`}
              style={isKeep ? undefined : { opacity: hdrOn ? 1 : 0, transition: 'none' }}
            >
              <span>{screen === 'list' ? 'Материалы' : item.title}</span>
            </div>
            <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
              <div ref={listRef} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
                <div className="mini-screen-body" style={{ gap: 12 }}>
                  {T6_SCREEN_ITEMS.map((it, i) => (
                    <button key={it.title} type="button" className="mini-item" onClick={() => openItem(i)}>
                      {it.title}
                    </button>
                  ))}
                </div>
              </div>
              <div ref={detRef} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
                <div className="mini-screen-body" style={{ gap: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--stage-text)' }}>{item.title}</div>
                  <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[0]}</div>
                  <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[1]}</div>
                  <button
                    type="button"
                    className="mini-item"
                    style={{ width: 'auto', alignSelf: 'flex-start', padding: '7px 14px' }}
                    onClick={goBack}
                  >
                    Назад
                  </button>
                </div>
              </div>
            </div>
          </div>
          <span className="stage-readout">
            {isKeep ? 'Шапка экрана живёт весь переход — контекст не исчезает' : 'Шапка исчезает и появляется заново — контекст теряется'}
          </span>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры демо">
        <Segmented
          ariaLabel="Режим перехода"
          options={[
            { value: 'keep', label: 'Сохранять контекст' },
            { value: 'hard', label: 'Резкая смена' },
          ]}
          value={mode}
          onChange={changeMode}
        />
        <Param label="Длительность" value={duration} min={150} max={1800} step={10} unit=" мс" onChange={setDuration} />
      </div>
    </div>
  );
}

/* ============================================================
   6.2 Shared element: обложка продолжает движение (FLIP)
   ============================================================ */

interface T6Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface GhostPose {
  dx: number;
  dy: number;
  sx: number;
  sy: number;
}

const T6_SHARE_CARDS = [
  {
    title: 'Сетка и ритм',
    sub: 'Модульная система',
    color: '#2997ff',
    lines: ['Восьмипиксельная сетка держит вертикальный ритм.', 'Отступы кодируют иерархию сильнее, чем размер шрифта.'],
  },
  {
    title: 'Цвет и контраст',
    sub: 'Палитра темы',
    color: '#64c8ff',
    lines: ['Контраст текста с фоном — не ниже 4.5:1.', 'Акцентный цвет один, поддерживающих — не больше двух.'],
  },
  {
    title: 'Типографика',
    sub: 'Шкала размеров',
    color: '#ffb340',
    lines: ['Три начертания закрывают все задачи интерфейса.', 'Межстрочный интервал 1.4–1.6 читается спокойнее всего.'],
  },
] as const;

export function DemoT6SharedElement() {
  const [selected, setSelected] = useState<number | null>(null);
  const [duration, setDuration] = useState(320);

  const { run, stop } = useRafTransition();
  const screenRef = useRef<HTMLDivElement | null>(null);
  const listLayerRef = useRef<HTMLDivElement | null>(null);
  const detLayerRef = useRef<HTMLDivElement | null>(null);
  const listCoverRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const detCoverRef = useRef<HTMLSpanElement | null>(null);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const srcRectRef = useRef<T6Rect | null>(null);
  const ghostPoseRef = useRef<GhostPose>({ dx: 0, dy: 0, sx: 1, sy: 1 });
  const layerPoseRef = useRef({ listOp: 1, detOp: 0 });
  const durationRef = useRef(duration);
  durationRef.current = duration;

  /** Прямоугольник элемента в координатах мини-экрана */
  const relRect = useCallback((el: HTMLElement): T6Rect => {
    const c = screenRef.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!c) return { x: r.left, y: r.top, w: r.width, h: r.height };
    return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height };
  }, []);

  const applyGhost = useCallback(() => {
    const g = ghostRef.current;
    if (!g) return;
    const gp = ghostPoseRef.current;
    g.style.transform = `translate(${gp.dx}px, ${gp.dy}px) scale(${gp.sx}, ${gp.sy})`;
  }, []);

  const applyLayers = useCallback(() => {
    const lp = layerPoseRef.current;
    if (listLayerRef.current) listLayerRef.current.style.opacity = String(lp.listOp);
    if (detLayerRef.current) detLayerRef.current.style.opacity = String(lp.detOp);
  }, []);

  useLayoutEffect(() => {
    applyLayers();
  }, [applyLayers]);

  /** Полёт обложки из srcRect в шапку деталей + кроссфейд слоёв */
  const flyToDetail = useCallback(
    (index: number, srcRect: T6Rect) => {
      const targetEl = detCoverRef.current;
      const g = ghostRef.current;
      if (!targetEl || !g) return;
      const tr = relRect(targetEl);
      g.style.left = `${tr.x}px`;
      g.style.top = `${tr.y}px`;
      g.style.width = `${tr.w}px`;
      g.style.height = `${tr.h}px`;
      g.style.background = T6_SHARE_CARDS[index].color;
      g.style.opacity = '1';
      ghostPoseRef.current = { dx: srcRect.x - tr.x, dy: srcRect.y - tr.y, sx: srcRect.w / tr.w, sy: srcRect.h / tr.h };
      applyGhost();
      const gf = { ...ghostPoseRef.current };
      const lf = { ...layerPoseRef.current };
      run(
        durationRef.current,
        (p) => {
          const gp = ghostPoseRef.current;
          gp.dx = lerp(gf.dx, 0, p);
          gp.dy = lerp(gf.dy, 0, p);
          gp.sx = lerp(gf.sx, 1, p);
          gp.sy = lerp(gf.sy, 1, p);
          applyGhost();
          layerPoseRef.current.listOp = lerp(lf.listOp, 0, p);
          layerPoseRef.current.detOp = lerp(lf.detOp, 1, p);
          applyLayers();
        },
        undefined,
        easeInOut
      );
    },
    [relRect, applyGhost, applyLayers, run]
  );

  // FLIP: Last — после коммита рендера деталей измеряем цель и доигрываем (Invert → Play)
  useLayoutEffect(() => {
    if (selected === null) return;
    const src = srcRectRef.current;
    if (src) flyToDetail(selected, src);
  }, [selected, flyToDetail]);

  const openCard = (i: number) => {
    const cover = listCoverRefs.current[i];
    if (!cover) return;
    const src = relRect(cover);
    srcRectRef.current = src;
    if (selected === i) {
      // карточка уже открыта — доигрываем слой до полного состояния
      flyToDetail(i, src);
      return;
    }
    setSelected(i);
  };

  const closeCard = () => {
    if (selected === null) return;
    const g = ghostRef.current;
    const cover = listCoverRefs.current[selected];
    if (!g || !cover) {
      setSelected(null);
      return;
    }
    stop();
    const from = relRect(g); // текущее визуальное положение обложки
    const to = relRect(cover); // ячейка карточки в списке
    g.style.left = `${to.x}px`;
    g.style.top = `${to.y}px`;
    g.style.width = `${to.w}px`;
    g.style.height = `${to.h}px`;
    g.style.background = T6_SHARE_CARDS[selected].color;
    g.style.opacity = '1';
    ghostPoseRef.current = { dx: from.x - to.x, dy: from.y - to.y, sx: from.w / to.w, sy: from.h / to.h };
    applyGhost();
    const gf = { ...ghostPoseRef.current };
    const lf = { ...layerPoseRef.current };
    run(
      durationRef.current,
      (p) => {
        const gp = ghostPoseRef.current;
        gp.dx = lerp(gf.dx, 0, p);
        gp.dy = lerp(gf.dy, 0, p);
        gp.sx = lerp(gf.sx, 1, p);
        gp.sy = lerp(gf.sy, 1, p);
        applyGhost();
        layerPoseRef.current.listOp = lerp(lf.listOp, 1, p);
        layerPoseRef.current.detOp = lerp(lf.detOp, 0, p);
        applyLayers();
      },
      () => {
        g.style.opacity = '0';
        setSelected(null);
      },
      easeInOut
    );
  };

  const item = selected !== null ? T6_SHARE_CARDS[selected] : null;

  return (
    <div className="demo-card">
      <DemoStage caption="Обложка продолжает движение" tall label="Shared element: перелёт обложки из карточки в шапку деталей" hint="FLIP: First — Last — Invert — Play">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div className="mini-screen" ref={screenRef}>
            <div ref={listLayerRef} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
              <div className="mini-screen-header">
                <span>Статьи</span>
              </div>
              <div className="mini-screen-body" style={{ gap: 12 }}>
                {T6_SHARE_CARDS.map((card, i) => (
                  <button key={card.title} type="button" className="mini-item" style={{ display: 'flex', alignItems: 'center', gap: 10 }} onClick={() => openCard(i)}>
                    <span
                      ref={(el) => {
                        listCoverRefs.current[i] = el;
                      }}
                      style={{ width: 46, height: 46, borderRadius: 10, background: card.color, flexShrink: 0 }}
                    />
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <span style={{ fontWeight: 600 }}>{card.title}</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--stage-muted)' }}>{card.sub}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div ref={detLayerRef} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
              {item && (
                <>
                  <div className="mini-screen-header" style={{ justifyContent: 'flex-start', gap: 10 }}>
                    <span ref={detCoverRef} style={{ width: 52, height: 52, borderRadius: 10, background: item.color, flexShrink: 0 }} />
                    <span style={{ fontWeight: 700, lineHeight: 1.2 }}>{item.title}</span>
                  </div>
                  <div className="mini-screen-body" style={{ gap: 12 }}>
                    <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[0]}</div>
                    <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[1]}</div>
                    <button
                      type="button"
                      className="mini-item"
                      style={{ width: 'auto', alignSelf: 'flex-start', padding: '7px 14px' }}
                      onClick={closeCard}
                    >
                      Назад
                    </button>
                  </div>
                </>
              )}
            </div>
            {/* Летящая копия обложки: измеряется и доигрывает в целевую позицию */}
            <div
              ref={ghostRef}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 0,
                height: 0,
                borderRadius: 10,
                opacity: 0,
                zIndex: 3,
                pointerEvents: 'none',
                transformOrigin: 'top left',
              }}
            />
          </div>
          <span className="stage-readout">FLIP · {duration} мс · ease-in-out · обложка 46×46 → 52×52</span>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры демо">
        <Param label="Длительность полёта" value={duration} min={150} max={1800} step={10} unit=" мс" onChange={setDuration} />
        <span className="demo-note">
          Обложка измеряется до и после рендера деталей, ставится в инвертированную позу и доигрывает движение в целевую точку; остальной список уходит в fade.
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   6.3 Modal и overlay: открытие и закрытие слоя
   ============================================================ */

type T6ModalPhase = 'closed' | 'opening' | 'open' | 'closing';

const T6_MODAL_CLOSE_MS = 240;

const t6MiniBtn: CSSProperties = {
  flex: 1,
  padding: '8px 10px',
  borderRadius: 10,
  border: '1px solid var(--stage-border)',
  background: 'var(--stage-surface)',
  color: 'var(--stage-text)',
  fontSize: '0.72rem',
  fontWeight: 600,
  cursor: 'pointer',
  textAlign: 'center',
};

export function DemoT6Modal() {
  const [phase, setPhase] = useState<T6ModalPhase>('closed');
  const [duration, setDuration] = useState(260);
  const [closeMode, setCloseMode] = useState<'animated' | 'instant'>('animated');

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const entered = phase === 'open';
  const overlayMs = Math.max(120, Math.round(duration * 0.78));

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  // Открытие: два кадра в стартовой позе, затем переход в целевую
  useEffect(() => {
    if (phase !== 'opening') return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPhase('open'));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [phase]);

  // Фокус внутрь слоя при открытии
  useEffect(() => {
    if (phase === 'opening') closeBtnRef.current?.focus();
  }, [phase]);

  const closeLayer = useCallback(() => {
    if (phase === 'opening') {
      setPhase('closed');
      triggerRef.current?.focus();
      return;
    }
    if (phase !== 'open') return;
    if (closeMode === 'instant') {
      setPhase('closed');
      triggerRef.current?.focus();
      return;
    }
    setPhase('closing');
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPhase('closed');
      triggerRef.current?.focus();
    }, T6_MODAL_CLOSE_MS);
  }, [phase, closeMode]);

  // Escape работает, только пока слой открыт; слушатель снимается в cleanup
  useEffect(() => {
    if (phase !== 'open') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLayer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, closeLayer]);

  const openLayer = () => {
    if (phase !== 'closed') return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPhase('opening');
  };

  const phaseLabel = phase === 'closed' ? 'закрыто' : phase === 'opening' ? 'открытие' : phase === 'open' ? 'открыто' : 'закрытие';

  return (
    <div className="demo-card">
      <DemoStage caption="Слой приходит ближе" tall label="Модальный слой: открытие и закрытие с обратной анимацией" hint="Кнопка, клик по фону или Escape закрывают слой — с обратной анимацией">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div className="mini-screen" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="mini-screen-header">
              <span>Настройки</span>
            </div>
            <div className="mini-screen-body" style={{ flex: 1, gap: 12 }}>
              {['Аккаунт', 'Уведомления', 'Тема оформления'].map((label) => (
                <div key={label} className="mini-item" style={{ cursor: 'default' }}>
                  {label}
                </div>
              ))}
              <button
                ref={triggerRef}
                type="button"
                className="mini-item"
                onClick={openLayer}
                style={{ background: '#2997ff', borderColor: 'transparent', color: '#14141c', fontWeight: 700, textAlign: 'center' }}
              >
                Открыть слой
              </button>
            </div>
            {phase !== 'closed' && (
              <div
                className="scene-modal-overlay"
                onClick={closeLayer}
                style={{
                  opacity: entered ? 1 : 0,
                  transition: `opacity ${overlayMs}ms ease-out`,
                  pointerEvents: entered ? 'auto' : 'none',
                }}
              >
                <div
                  className="scene-modal"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    padding: 16,
                    opacity: entered ? 1 : 0,
                    transform: entered ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.97)',
                    transition: `transform ${duration}ms cubic-bezier(0, 0, 0.58, 1), opacity ${duration}ms ease-out`,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 6 }}>Подтверждение</div>
                  <div style={{ fontSize: '0.7rem', lineHeight: 1.5, color: 'var(--stage-muted)', marginBottom: 14 }}>
                    Изменения применятся ко всем экранам приложения.
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button ref={closeBtnRef} type="button" onClick={closeLayer} style={t6MiniBtn}>
                      Закрыть
                    </button>
                    <button type="button" onClick={closeLayer} style={{ ...t6MiniBtn, background: '#2997ff', borderColor: 'transparent', color: '#14141c' }}>
                      Применить
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <span className="stage-readout">
            Фаза: {phaseLabel} · закрытие за {closeMode === 'animated' ? `${T6_MODAL_CLOSE_MS} мс` : '0 мс'}
          </span>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры демо">
        <Segmented
          ariaLabel="Режим закрытия"
          options={[
            { value: 'animated', label: 'С обратной анимацией' },
            { value: 'instant', label: 'Мгновенное закрытие' },
          ]}
          value={closeMode}
          onChange={setCloseMode}
        />
        <Param label="Длительность открытия" value={duration} min={150} max={1800} step={10} unit=" мс" onChange={setDuration} />
      </div>
    </div>
  );
}

/* ============================================================
   6.4 Navigation transitions: вперёд и назад зеркальны
   ============================================================ */

interface T6NavPose {
  l1x: number;
  dim: number;
  l2x: number;
  l2op: number;
}

const T6_NAV_ROOT: T6NavPose = { l1x: 0, dim: 0, l2x: 100, l2op: 1 };
const T6_NAV_PUSHED: T6NavPose = { l1x: -25, dim: 0.35, l2x: 0, l2op: 1 };

const T6_NAV_ITEMS = ['Новинки', 'Популярное', 'Архив'] as const;

export function DemoT6Nav() {
  const [level, setLevel] = useState<1 | 2>(1);
  const [mode, setMode] = useState<'coordinated' | 'random'>('coordinated');
  const [duration, setDuration] = useState(300);
  const [lastDir, setLastDir] = useState<'push' | 'pop' | null>(null);

  const { run, stop } = useRafTransition();
  const l1Ref = useRef<HTMLDivElement | null>(null);
  const dimRef = useRef<HTMLDivElement | null>(null);
  const l2Ref = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<T6NavPose>({ ...T6_NAV_ROOT });

  const applyPose = useCallback(() => {
    const p = poseRef.current;
    if (l1Ref.current) l1Ref.current.style.transform = `translateX(${p.l1x}%)`;
    if (dimRef.current) dimRef.current.style.opacity = String(p.dim);
    if (l2Ref.current) {
      l2Ref.current.style.transform = `translateX(${p.l2x}%)`;
      l2Ref.current.style.opacity = String(p.l2op);
    }
  }, []);

  useLayoutEffect(() => {
    applyPose();
  }, [applyPose]);

  useEffect(
    () => () => {
      stop();
    },
    [stop]
  );

  // Вперёд: новый слой въезжает справа (100% → 0), старый уходит влево с затемнением
  const push = () => {
    setLevel(2);
    setLastDir('push');
    const from = { ...poseRef.current };
    run(
      duration,
      (p) => {
        const s = poseRef.current;
        s.l1x = lerp(from.l1x, T6_NAV_PUSHED.l1x, p);
        s.dim = lerp(from.dim, T6_NAV_PUSHED.dim, p);
        s.l2x = lerp(from.l2x, T6_NAV_PUSHED.l2x, p);
        s.l2op = lerp(from.l2op, T6_NAV_PUSHED.l2op, p);
        applyPose();
      },
      undefined,
      easeOut
    );
  };

  const pop = () => {
    setLevel(1);
    setLastDir('pop');
    const from = { ...poseRef.current };
    if (mode === 'random') {
      // Ориентация сломана: назад слой уезжает в ту же сторону, что и при «вперёд»
      run(
        duration,
        (p) => {
          const s = poseRef.current;
          s.l1x = lerp(from.l1x, 0, p);
          s.dim = lerp(from.dim, 0, p);
          s.l2x = lerp(from.l2x, -30, p);
          s.l2op = lerp(from.l2op, 0, p);
          applyPose();
        },
        () => {
          Object.assign(poseRef.current, T6_NAV_ROOT);
          applyPose();
        },
        easeOut
      );
      return;
    }
    // Назад — строго зеркально: верхний слой уходит вправо, нижний возвращается
    run(
      duration,
      (p) => {
        const s = poseRef.current;
        s.l1x = lerp(from.l1x, T6_NAV_ROOT.l1x, p);
        s.dim = lerp(from.dim, T6_NAV_ROOT.dim, p);
        s.l2x = lerp(from.l2x, T6_NAV_ROOT.l2x, p);
        s.l2op = lerp(from.l2op, T6_NAV_ROOT.l2op, p);
        applyPose();
      },
      undefined,
      easeOut
    );
  };

  const changeMode = (m: 'coordinated' | 'random') => {
    setMode(m);
    stop();
    Object.assign(poseRef.current, level === 2 ? T6_NAV_PUSHED : T6_NAV_ROOT);
    applyPose();
  };

  const forwardLike = lastDir === 'push' || (lastDir === 'pop' && mode === 'random');
  const backLike = lastDir === 'pop' && mode === 'coordinated';
  const broken = mode === 'random' && lastDir === 'pop';

  return (
    <div className="demo-card">
      <DemoStage caption="Стек навигации: вперёд и назад зеркальны" tall label="Навигация между двумя уровнями с зеркальными направлениями" hint="Уровень вложенности кодируется направлением движения">
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <div className="mini-screen">
            <div ref={l1Ref} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
              <div className="mini-screen-header">
                <span>Каталог</span>
              </div>
              <div className="mini-screen-body" style={{ gap: 12 }}>
                {T6_NAV_ITEMS.map((label) => (
                  <button key={label} type="button" className="mini-item" onClick={push}>
                    {label}
                  </button>
                ))}
              </div>
              <div ref={dimRef} style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none' }} />
            </div>
            <div ref={l2Ref} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
              <div className="mini-screen-header">
                <span>Уровень 2</span>
              </div>
              <div className="mini-screen-body" style={{ gap: 12 }}>
                <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>
                  Вы на уровень ниже: верхний слой приехал справа, нижний уехал влево и затемнился.
                </div>
                <button
                  type="button"
                  className="mini-item"
                  style={{ width: 'auto', alignSelf: 'flex-start', padding: '7px 14px' }}
                  onClick={pop}
                >
                  Назад
                </button>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span
              className="stage-readout"
              style={{ color: forwardLike ? 'var(--stage-accent)' : 'var(--stage-muted)', fontWeight: forwardLike ? 700 : 400 }}
            >
              → вперёд
            </span>
            <span
              className="stage-readout"
              style={{ color: backLike ? 'var(--stage-accent)' : 'var(--stage-muted)', fontWeight: backLike ? 700 : 400 }}
            >
              ← назад
            </span>
            <span className="stage-readout" style={{ maxWidth: 190 }}>
              {broken ? 'Назад едет влево, как вперёд, — ориентация стека сломана' : 'Назад — точное зеркало вперёда'}
            </span>
            <span className="stage-readout">Стек: {level === 2 ? 'Каталог → Уровень 2' : 'Каталог'}</span>
          </div>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры демо">
        <Segmented
          ariaLabel="Согласованность направлений"
          options={[
            { value: 'coordinated', label: 'Согласованные направления' },
            { value: 'random', label: 'Случайные' },
          ]}
          value={mode}
          onChange={changeMode}
        />
        <Param label="Длительность" value={duration} min={150} max={1800} step={10} unit=" мс" onChange={setDuration} />
      </div>
    </div>
  );
}

/* ============================================================
   6.5 Reduced motion: альтернативы, а не отсутствие движения
   ============================================================ */

type T6RMMode = 'full' | 'soft' | 'none';

interface T6RMPose {
  listX: number;
  listOp: number;
  detX: number;
  detOp: number;
}

const T6_RM_IDLE: T6RMPose = { listX: 0, listOp: 1, detX: 100, detOp: 0 };
const T6_RM_FULL: T6RMPose = { listX: -30, listOp: 0.9, detX: 0, detOp: 1 };
const T6_RM_SOFT: T6RMPose = { listX: 0, listOp: 0, detX: 0, detOp: 1 };

const T6_RM_ITEMS = [
  {
    title: 'Профиль',
    lines: ['Имя, аватар и настройки входа.', 'Данные синхронизируются между устройствами.'],
  },
  {
    title: 'Уведомления',
    lines: ['Каналы, тихие часы и приоритеты.', 'Каждое уведомление отключается точечно.'],
  },
  {
    title: 'Приватность',
    lines: ['Кто видит вашу активность и историю.', 'Экспорт и удаление данных — в один шаг.'],
  },
] as const;

export function DemoT6ReducedMotion() {
  const prefersReduced = usePrefersReducedMotion();
  const [mode, setMode] = useState<T6RMMode>(() => (prefersReduced ? 'none' : 'full'));
  const [screen, setScreen] = useState<'list' | 'detail'>('list');
  const [selected, setSelected] = useState(0);

  const { run, stop } = useRafTransition();
  const listRef = useRef<HTMLDivElement | null>(null);
  const detRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const poseRef = useRef<T6RMPose>({ ...T6_RM_IDLE });

  const applyPose = useCallback(() => {
    const p = poseRef.current;
    if (listRef.current) {
      listRef.current.style.transform = `translateX(${p.listX}%)`;
      listRef.current.style.opacity = String(p.listOp);
    }
    if (detRef.current) {
      detRef.current.style.transform = `translateX(${p.detX}%)`;
      detRef.current.style.opacity = String(p.detOp);
    }
  }, []);

  useLayoutEffect(() => {
    applyPose();
  }, [applyPose]);

  useEffect(
    () => () => {
      stop();
    },
    [stop]
  );

  const clearFlash = useCallback(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.transition = 'none';
    el.style.backgroundColor = 'transparent';
  }, []);

  // Подсветка заголовка для режима «Без движения»: рефлоу гарантирует старт перехода
  const flashTitle = useCallback(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.transition = 'none';
    el.style.backgroundColor = 'rgba(41, 151, 255, 0.45)';
    void el.offsetWidth;
    el.style.transition = 'background-color 400ms ease-out';
    el.style.backgroundColor = 'transparent';
  }, []);

  const openDetail = () => {
    if (screen === 'detail') return;
    setScreen('detail');
    if (mode === 'none') {
      // Мгновенная смена 0 мс + подсветка заголовка 400 мс
      Object.assign(poseRef.current, T6_RM_FULL);
      applyPose();
      flashTitle();
      return;
    }
    if (mode === 'soft') {
      // Только fade 120 мс, без перемещений
      poseRef.current.detX = 0;
      applyPose();
      const from = { ...poseRef.current };
      run(
        120,
        (p) => {
          const s = poseRef.current;
          s.listOp = lerp(from.listOp, T6_RM_SOFT.listOp, p);
          s.detOp = lerp(from.detOp, T6_RM_SOFT.detOp, p);
          applyPose();
        },
        () => {
          Object.assign(poseRef.current, T6_RM_SOFT);
          applyPose();
        },
        easeOut
      );
      return;
    }
    // Полное движение: translate + fade 280 мс
    const from = { ...poseRef.current };
    run(
      280,
      (p) => {
        const s = poseRef.current;
        s.listX = lerp(from.listX, T6_RM_FULL.listX, p);
        s.listOp = lerp(from.listOp, T6_RM_FULL.listOp, p);
        s.detX = lerp(from.detX, T6_RM_FULL.detX, p);
        s.detOp = lerp(from.detOp, T6_RM_FULL.detOp, p);
        applyPose();
      },
      undefined,
      easeOut
    );
  };

  const goBack = () => {
    if (screen === 'list') return;
    setScreen('list');
    if (mode === 'none') {
      Object.assign(poseRef.current, T6_RM_IDLE);
      applyPose();
      clearFlash();
      return;
    }
    if (mode === 'soft') {
      const from = { ...poseRef.current };
      run(
        120,
        (p) => {
          const s = poseRef.current;
          s.listOp = lerp(from.listOp, T6_RM_IDLE.listOp, p);
          s.detOp = lerp(from.detOp, T6_RM_IDLE.detOp, p);
          applyPose();
        },
        () => {
          Object.assign(poseRef.current, T6_RM_IDLE);
          applyPose();
        },
        easeOut
      );
      return;
    }
    const from = { ...poseRef.current };
    run(
      280,
      (p) => {
        const s = poseRef.current;
        s.listX = lerp(from.listX, T6_RM_IDLE.listX, p);
        s.listOp = lerp(from.listOp, T6_RM_IDLE.listOp, p);
        s.detX = lerp(from.detX, T6_RM_IDLE.detX, p);
        s.detOp = lerp(from.detOp, T6_RM_IDLE.detOp, p);
        applyPose();
      },
      undefined,
      easeOut
    );
  };

  // Смена режима приводит сцену к исходному списку мгновенно
  const changeMode = (m: T6RMMode) => {
    setMode(m);
    stop();
    Object.assign(poseRef.current, T6_RM_IDLE);
    applyPose();
    setScreen('list');
    clearFlash();
  };

  const item = T6_RM_ITEMS[selected];
  const modeHint = mode === 'full' ? 'Translate + fade · 280 мс · ease-out' : mode === 'soft' ? 'Только fade · 120 мс · без перемещений' : 'Мгновенная смена · подсветка заголовка 400 мс';

  return (
    <div className="demo-card">
      <DemoStage caption="Один переход — три режима" tall label="Один переход в трёх режимах: полное движение, сокращённое, без движения" hint={modeHint}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div className="mini-screen" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="mini-screen-header">
              <span>Настройки</span>
            </div>
            <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
              <div ref={listRef} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
                <div className="mini-screen-body" style={{ gap: 12 }}>
                  {T6_RM_ITEMS.map((it, i) => (
                    <button
                      key={it.title}
                      type="button"
                      className="mini-item"
                      style={i === selected ? { borderColor: 'var(--stage-accent)', background: 'rgba(41, 151, 255, 0.14)' } : undefined}
                      onClick={() => setSelected(i)}
                    >
                      {it.title}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="mini-item"
                    onClick={openDetail}
                    style={{ background: '#2997ff', borderColor: 'transparent', color: '#14141c', fontWeight: 700, textAlign: 'center' }}
                  >
                    Открыть детали
                  </button>
                </div>
              </div>
              <div ref={detRef} style={{ position: 'absolute', inset: 0, background: '#1a1a22' }}>
                <div className="mini-screen-body" style={{ gap: 12 }}>
                  <div ref={titleRef} style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--stage-text)' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[0]}</div>
                  <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[1]}</div>
                  <button
                    type="button"
                    className="mini-item"
                    style={{ width: 'auto', alignSelf: 'flex-start', padding: '7px 14px' }}
                    onClick={goBack}
                  >
                    Назад
                  </button>
                </div>
              </div>
            </div>
          </div>
          <span className="stage-readout">Система сообщает: prefers-reduced-motion: {prefersReduced ? 'reduce' : 'no-preference'}</span>
          <span className="stage-readout" style={{ maxWidth: 300, textAlign: 'center' }}>
            Во всех трёх режимах сохраняется понимание состояния: что открылось и куда вернуться
          </span>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры демо">
        <Segmented
          ariaLabel="Режим движения"
          options={[
            { value: 'full', label: 'Полное движение' },
            { value: 'soft', label: 'Сокращённое' },
            { value: 'none', label: 'Без движения' },
          ]}
          value={mode}
          onChange={changeMode}
        />
        <span className="demo-note">
          Режим по умолчанию берётся из системной настройки: при включённом prefers-reduced-motion сцена стартует в режиме «Без движения».
        </span>
      </div>
    </div>
  );
}
