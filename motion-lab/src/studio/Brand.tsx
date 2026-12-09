/* ============================================================
   Motion Lab — фирменный блок: логотип-марка и словесный знак.
   Шар в марке непрерывно анимируется — продукт про движение,
   поэтому и логотип живой.
   ============================================================ */

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg-main" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5E5CE6" />
          <stop offset="1" stopColor="#64D2FF" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#lg-main)" />
      <path
        d="M14 44 L14 22 L24 36 L34 22 L34 44"
        stroke="#fff"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="26" r="5" fill="#fff">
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
