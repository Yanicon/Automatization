/* ============================================================
   Motion Lab — живые motion-превью для карточек тем.
   Каждая превью — настоящая CSS-анимация, отражающая смысл темы.
   ============================================================ */

export function TopicPreview({ kind }: { kind: 'ball' | 'curve' | 'button' | 'icon' | 'blocks' | 'screens' }) {
  const inner = (() => {
    switch (kind) {
    case 'ball':
      return (
        <div className="tp tp-ball" aria-hidden="true">
          <span className="tp-dot" />
          <span className="tp-dot tp-dot-2" />
          <span className="tp-dot tp-dot-3" />
        </div>
      );
    case 'curve':
      return (
        <div className="tp" aria-hidden="true">
          <svg viewBox="0 0 200 120" width="100%" height="100%">
            <path d="M24 104 C 90 104, 90 24, 176 24" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeDasharray="4 5" />
            <path d="M24 104 L176 104 M24 104 L24 24" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
            <circle r="7" fill="#fff">
              <animateMotion dur="2.2s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.42 0 0.58 1" path="M24 104 C 90 104, 90 24, 176 24" />
            </circle>
          </svg>
        </div>
      );
    case 'button':
      return (
        <div className="tp tp-center" aria-hidden="true">
          <span className="tp-btn">Готово</span>
        </div>
      );
    case 'icon':
      return (
        <div className="tp tp-center" aria-hidden="true">
          <svg width="44" height="44" viewBox="0 0 24 24">
            <g fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
              <line x1="5" y1="7" x2="19" y2="7" className="tp-line-1" />
              <line x1="5" y1="12" x2="19" y2="12" className="tp-line-2" />
              <line x1="5" y1="17" x2="19" y2="17" className="tp-line-3" />
            </g>
            <path d="M12 20 C 7 16, 4 13.5, 4 10.5 C 4 8.5, 5.6 7, 7.6 7 C 9.4 7, 11 8.2, 12 9.6 C 13 8.2, 14.6 7, 16.4 7 C 18.4 7, 20 8.5, 20 10.5 C 20 13.5, 17 16, 12 20 Z" fill="none" stroke="#fff" strokeWidth="0" className="tp-heart">
              <animate attributeName="stroke-width" values="0;0;2.2;2.2;0" keyTimes="0;0.55;0.6;0.85;0.9" dur="4s" repeatCount="indefinite" />
            </path>
          </svg>
        </div>
      );
    case 'blocks':
      return (
        <div className="tp tp-center tp-blocks" aria-hidden="true">
          <span className="tp-card" />
          <span className="tp-card" />
          <span className="tp-card" />
          <span className="tp-card" />
        </div>
      );
    case 'screens':
      return (
        <div className="tp tp-center tp-screens" aria-hidden="true">
          <span className="tp-screen">
            <span className="tp-screen-hero" />
            <span className="tp-screen-line" />
            <span className="tp-screen-line tp-screen-line-2" />
          </span>
        </div>
      );
    }
  })();
  return (
    <div className="topic-preview" aria-hidden="true">
      {inner}
    </div>
  );
}
