import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/overpass/latin-400.css';
import '@fontsource/overpass/latin-600.css';
import '@fontsource/overpass/latin-800.css';
import '@fontsource/overpass-mono/latin-500.css';
import './styles/base.css';
import './styles/parts.css';
import './styles/art.css';
import { App } from './App';
import { defs } from './art/draw';
import './progress/account';

// Light and shadow for all drawings, once for the whole page.
document.body.insertAdjacentHTML('afterbegin', defs);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
