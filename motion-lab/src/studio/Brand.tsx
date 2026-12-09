/* ============================================================
   Motion Lab — фирменный блок: логотип-марка и словесный знак.

   Apple-марка: скруглённый чёрный квадрат (как значок приложения),
   белая траектория, синий шар — единственный акцентный цвет.
   Шар непрерывно анимируется — продукт про движение,
   поэтому и логотип живой.
   ============================================================ */

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#1d1d1f" />
      <path
        d="M14 44 L14 22 L24 36 L34 22 L34 44"
        stroke="#fff"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="47" cy="26" r="6" fill="#2997ff">
        <animate
          attributeName="cy"
          values="26;44;26"
          dur="1.6s"
          repeatCount="indefinite"
          keyTimes="0;0.5;1"
          calcMode="spline"
          keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
        />
      </circle>
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      Motion&nbsp;<b>Lab</b>
    </span>
  );
}
