import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './theme.css';

// Register service worker via vite-plugin-pwa (auto-injected)
// This file just mounts the React app

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
