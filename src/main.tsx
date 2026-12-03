import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import './index.css';
import Home from './pages/Home';
import ErrorBoundary from './components/ErrorBoundary';
import { SiteProvider } from './lib/content';
const Admin = lazy(() => import('./pages/Admin'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
    <SiteProvider>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<div className="min-h-screen bg-night" />}><Admin /></Suspense>} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
    </SiteProvider>
    </ErrorBoundary>
  </StrictMode>,
);
