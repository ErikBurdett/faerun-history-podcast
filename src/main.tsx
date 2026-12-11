import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { initializeAnalytics } from './lib/analytics';
import './index.css';
import './folio.css';

// Google Analytics loads from here, after the visitor's choice is known, never in development.
if (import.meta.env.PROD) initializeAnalytics();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);

