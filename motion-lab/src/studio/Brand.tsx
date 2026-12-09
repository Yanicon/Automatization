/* ============================================================
   PAIT Lab — фирменный блок.

   Логотип построен из букв приложения Pait-horizontal.svg:
   белые геометрические литеры PAIT на чёрной плашке.
   Марка — чёрный квадрат с литерой «P», красная точка
   непрерывно движется: продукт про движение, логотип живой.
   ============================================================ */

/* Литера «P» из приложенного знака (bounds ~ x 50–238, y 50–235) */
const P_PATH =
  'M158.104 50.2363C174.855 50.2363 189.144 53.0283 200.969 58.6123C212.958 64.032 222.073 71.8332 228.314 82.0157C234.555 92.034 237.675 103.859 237.675 117.49C237.675 131.122 234.555 143.029 228.314 153.211C222.073 163.23 212.958 171.031 200.969 176.615C189.144 182.034 174.855 184.744 158.104 184.744H80.0101V135.228H153.916C160.156 135.228 165.001 133.667 168.45 130.547C171.899 127.426 173.624 123.074 173.624 117.49C173.624 111.742 171.899 107.39 168.45 104.434C165.001 101.313 160.156 99.753 153.916 99.753H85.4298L114.007 71.1762V235H50.4479V50.2363H158.104Z';

/* Литеры «AIT» — добор к «P» для полной плашки PAIT */
const AIT_PATHS = [
  'M287.654 203.96V153.458H413.54V203.96H287.654ZM394.078 50.2363L475.127 235H407.381L343.576 78.3204H359.835L296.03 235H228.283L309.333 50.2363H394.078Z',
  'M601.476 50.2363L653.54 86.6921L547.564 238.042L495.5 201.586L601.476 50.2363Z',
  'M752.079 78.4212H815.638V235.84H752.079V78.4212ZM685.564 51.0762H882.153V107.737H685.564V51.0762Z',
];

/** Марка: чёрный квадрат, белая «P», живая красная точка */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" fill="#0a0a0a" />
      <g transform="translate(14.8,15) scale(0.184) translate(-50.4,-50.2)">
        <path d={P_PATH} fill="#ffffff" />
      </g>
      {/* Красная точка — единственный акцент бренда */}
      <circle cx="52" cy="12" r="4.5" fill="var(--accent, #ff3b00)">
        <animate
          attributeName="cy"
          values="12;44;12"
          dur="1.9s"
          repeatCount="indefinite"
          keyTimes="0;0.5;1"
          calcMode="spline"
          keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
        />
        <animate
          attributeName="cx"
          values="52;52;52"
          dur="1.9s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}

/** Полная плашка «PAIT» из приложенного знака — для экрана входа */
export function PaitPlate({ height = 56 }: { height?: number }) {
  return (
    <svg
      height={height}
      viewBox="0 0 933 288"
      role="img"
      aria-label="PAIT"
      style={{ display: 'block' }}
    >
      <rect width="933" height="288" fill="#0a0a0a" />
      <path d={P_PATH} fill="#ffffff" />
      {AIT_PATHS.map((d, i) => (
        <path key={i} d={d} fill="#ffffff" />
      ))}
    </svg>
  );
}

/** Словесный знак: PAIT — плотный, LAB — тонкий с разрядкой */
export function Wordmark() {
  return (
    <span className="wordmark">
      PAIT&nbsp;<span className="wordmark-lab">LAB</span>
    </span>
  );
}
