import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import './index.css';

// Register Offline-First Service Worker (safe no-op when unsupported)
registerSW({
  immediate: true,
  onOfflineReady() {
    console.info('SICET Find PWA cached for offline campus jammer access.');
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
