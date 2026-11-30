import React from 'react';
import ReactDOM from 'react-dom/client';
import { inject as injectAnalytics } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { initGlobalTelemetryListeners } from './utils/telemetry';
import './index.css';

// Initialize global error telemetry and Vercel analytics
initGlobalTelemetryListeners();
injectAnalytics({ mode: 'production' });
injectSpeedInsights();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
