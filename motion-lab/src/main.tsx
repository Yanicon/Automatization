import React from 'react';
import ReactDOM from 'react-dom/client';
// Типографика Apple: системный стек SF Pro (на Mac рендерится SF),
// Inter Variable — ближайший веб-аналог для других платформ,
// Golos Text — полная кириллица-страховка.
import '@fontsource-variable/inter';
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
