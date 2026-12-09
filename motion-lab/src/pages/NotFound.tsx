/* ============================================================
   Motion Lab — страница 404
   ============================================================ */

import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Kit';

export function NotFound() {
  return (
    <div className="container" style={{ padding: 'var(--sp-9) var(--sp-4)', textAlign: 'center' }}>
      <div style={{ fontSize: '4.5rem', fontWeight: 800, letterSpacing: '-0.04em', background: 'var(--accent-grad)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
        404
      </div>
      <h1 style={{ fontSize: 'var(--fs-h2)', margin: '12px 0 10px' }}>Страница ушла в перелёт</h1>
      <p className="muted" style={{ maxWidth: 460, margin: '0 auto 24px' }}>
        Такого маршрута нет. Возможно, ссылка устарела — вернитесь на главную или к каталогу обучения.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/"><Button>На главную</Button></Link>
        <Link to="/learn"><Button variant="secondary">К обучению</Button></Link>
      </div>
    </div>
  );
}
