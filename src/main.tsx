import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import './index.css';
import ErrorBoundary from './components/ErrorBoundary';
import { SiteProvider } from './lib/content';
import Layout from './components/layout/Layout';
import Home from './pages/Home';

// every page except Home loads on demand, so the first visit stays fast
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const Insights = lazy(() => import('./pages/Insights'));
const PostPage = lazy(() => import('./pages/PostPage'));
const Contact = lazy(() => import('./pages/Contact'));
const Quote = lazy(() => import('./pages/Quote'));
const Careers = lazy(() => import('./pages/Careers'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Admin = lazy(() => import('./pages/Admin'));

const blank = <div className="min-h-screen" />;

/** Old /work addresses forward to /work. */
function OldProject() {
  const { slug = '' } = useParams();
  return <Navigate to={`/work/${slug}`} replace />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <SiteProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Suspense fallback={blank}>
            <Routes>
              <Route path="/admin/*" element={<Admin />} />
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="services" element={<Services />} />
                <Route path="services/:slug" element={<ServicePage />} />
                <Route path="services/:parent/:slug" element={<ServicePage />} />
                <Route path="work" element={<Portfolio />} />
                <Route path="work/:slug" element={<ProjectPage />} />
                <Route path="portfolio" element={<Navigate to="/work" replace />} />
                <Route path="portfolio/:slug" element={<OldProject />} />
                <Route path="insights" element={<Insights />} />
                <Route path="insights/:slug" element={<PostPage />} />
                <Route path="contact" element={<Contact />} />
                <Route path="quote" element={<Quote />} />
                <Route path="careers" element={<Careers />} />
                <Route path="privacy" element={<Legal which="privacy" />} />
                <Route path="terms" element={<Legal which="terms" />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </SiteProvider>
    </ErrorBoundary>
  </StrictMode>,
);
