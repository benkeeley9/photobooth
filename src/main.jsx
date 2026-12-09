import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { startTicker } from './lib/ticker.js';
import './index.css';

startTicker();

// BrowserRouter lets the app have several "pages" (/, /booth, ...) without reloading:
// React swaps the screen component when the address changes.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
