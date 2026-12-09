import React from 'react';
import ReactDOM from 'react-dom/client';
// Типографика Swiss / Typographic: один нейтральный гротеск (Golos Text —
// полная кириллица) + моно (IBM Plex Mono, кириллица) для метаданных и
// индексов. Пара по принципам Frontend-Design-SKILLS-for-AI.
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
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
