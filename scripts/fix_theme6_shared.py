#!/usr/bin/env python3
"""Заменяет секцию 6.2 Shared element в theme6.tsx на надёжную
реализацию через framer-motion layoutId (FLIP под капотом)."""
import re

PATH = '/home/z/my-project/motion-lab/src/demos/theme6.tsx'

with open(PATH, 'r', encoding='utf-8') as f:
    src = f.read()

start_marker = '/* ============================================================\n   6.2 Shared element'
end_marker = '/* ============================================================\n   6.3 Modal'

start = src.index(start_marker)
end = src.index(end_marker)

new_section = '''/* ============================================================
   6.2 Shared element: обложка продолжает движение.
   Реализация через framer-motion layoutId: одна и та же
   обложка живёт в карточке и в шапке деталей, framer сам
   измеряет позиции до/после рендера и доигрывает переход
   (First — Last — Invert — Play).
   ============================================================ */

const T6_SHARE_CARDS = [
  {
    title: 'Сетка и ритм',
    sub: 'Модульная система',
    color: '#ff3b00',
    lines: ['Восьмипиксельная сетка держит вертикальный ритм.', 'Отступы кодируют иерархию сильнее, чем размер шрифта.'],
  },
  {
    title: 'Цвет и контраст',
    sub: 'Палитра темы',
    color: '#f4f1eb',
    lines: ['Контраст текста с фоном — не ниже 4.5:1.', 'Акцентный цвет один, поддерживающих — не больше двух.'],
  },
  {
    title: 'Типографика',
    sub: 'Шкала размеров',
    color: '#8a8a82',
    lines: ['Три начертания закрывают все задачи интерфейса.', 'Межстрочный интервал 1.4–1.6 читается спокойнее всего.'],
  },
] as const;

export function DemoT6SharedElement() {
  const [selected, setSelected] = useState<number | null>(null);
  const [duration, setDuration] = useState(320);
  const reduced = usePrefersReducedMotion();

  const item = selected !== null ? T6_SHARE_CARDS[selected] : null;

  // Переход обложки и кроссфейд слоёв ведёт одна длительность
  const sec = Math.max(0.01, duration / 1000);
  const coverTransition = { type: 'tween' as const, duration: sec, ease: 'easeInOut' as const };
  const layerTransition = { duration: sec * 0.8, ease: 'easeOut' as const };

  return (
    <div className="demo-card">
      <DemoStage
        caption="Обложка продолжает движение"
        tall
        label="Shared element: перелёт обложки из карточки в шапку деталей"
        hint="Shared element: одна и та же обложка измеряется до и после смены экрана и доигрывает переход в новую позицию (First — Last — Invert — Play)"
        status={`layoutId · ${duration} мс · ease-in-out · обложка 46×46 → 52×52`}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div className="mini-screen is-wide">
            <AnimatePresence initial={false}>
              {selected === null && (
                <motion.div
                  key="list"
                  className="t6-layer"
                  exit={{ opacity: 0 }}
                  transition={layerTransition}
                >
                  <div className="mini-screen-header">
                    <span>Статьи</span>
                  </div>
                  <div className="mini-screen-body" style={{ gap: 12 }}>
                    {T6_SHARE_CARDS.map((card, i) => (
                      <button
                        key={card.title}
                        type="button"
                        className="mini-item"
                        style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                        onClick={() => setSelected(i)}
                      >
                        <motion.span
                          layoutId={`t6-cover-${i}`}
                          transition={coverTransition}
                          style={{ width: 46, height: 46, borderRadius: 1, background: card.color, flexShrink: 0 }}
                        />
                        <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                          <span style={{ fontWeight: 600 }}>{card.title}</span>
                          <span style={{ fontSize: '0.68rem', color: 'var(--stage-muted)' }}>{card.sub}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
              {selected !== null && item && (
                <motion.div
                  key="detail"
                  className="t6-layer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={layerTransition}
                >
                  <div className="mini-screen-header" style={{ justifyContent: 'flex-start', gap: 10 }}>
                    <motion.span
                      layoutId={`t6-cover-${selected}`}
                      transition={coverTransition}
                      style={{ width: 52, height: 52, borderRadius: 1, background: item.color, flexShrink: 0 }}
                    />
                    <span style={{ fontWeight: 700, lineHeight: 1.2 }}>{item.title}</span>
                  </div>
                  <div className="mini-screen-body" style={{ gap: 12 }}>
                    <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[0]}</div>
                    <div style={{ fontSize: '0.72rem', lineHeight: 1.55, color: 'var(--stage-muted)' }}>{item.lines[1]}</div>
                    <button
                      type="button"
                      className="mini-item"
                      style={{ width: 'auto', alignSelf: 'flex-start', padding: '7px 14px' }}
                      onClick={() => setSelected(null)}
                    >
                      Назад
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </DemoStage>
      <div className="demo-controls" role="group" aria-label="Параметры демо">
        <Param
          label="Длительность полёта"
          value={duration}
          min={150}
          max={1800}
          step={10}
          unit=" мс"
          onChange={setDuration}
        />
        <span className="demo-note">
          Нажмите на карточку — обложка перелетает в шапку деталей и увеличивается 46 → 52 px, остальной список уходит в fade. Кнопка «Назад» запускает обратный перелёт в свою ячейку списка.
        </span>
      </div>
    </div>
  );
}

'''

result = src[:start] + new_section + src[end:]
with open(PATH, 'w', encoding='utf-8') as f:
    f.write(result)

print('Shared element section replaced. New size:', len(result))
