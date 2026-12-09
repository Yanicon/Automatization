import React from 'react';
import ReactDOM from 'react-dom/client';
// Типографика: Unbounded для крупных заголовков, Golos Text — интерфейсный
// текст с полной кириллицей (пара подобрана по принципам impeccable:
// никакого «Inter на всё»).
import '@fontsource-variable/unbounded';
import '@fontsource-variable/golos-text';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/demo.css';
import './styles/previews.css';
import './styles/studio.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
