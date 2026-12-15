import { BrowserRouter, Routes, Route, useLocation } from 'react-router';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import Metadata from './components/Metadata';
import { DetailSkeleton } from './components/LoadingSkeleton';
import { AppActionsProvider } from './context/AppActions';
import useCustomCafes from './hooks/useCustomCafes';
import Home from './pages/Home';
import About from './pages/About';
import NotFound from './pages/NotFound';

const CafeDetailPage = lazy(() => import('./pages/CafeDetailPage'));
const SuggestModal = lazy(() => import('./components/SuggestModal'));

function AppContent() {
  const { pathname } = useLocation();
  const { addCustomCafe } = useCustomCafes();
  const [suggestState, setSuggestState] = useState({ open: false, tab: 'add', cafe: null });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const openSuggestModal = useCallback((tab = 'add', cafe = null) => {
    setSuggestState({ open: true, tab, cafe });
  }, []);

  const actions = useMemo(() => ({ openSuggestModal }), [openSuggestModal]);

  return (
    <AppActionsProvider value={actions}>
      <Metadata />
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/cafe/:slug"
              element={
                <Suspense fallback={<DetailSkeleton />}>
                  <CafeDetailPage />
                </Suspense>
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <Footer />
      {suggestState.open && (
        <Suspense fallback={null}>
          <SuggestModal
            initialTab={suggestState.tab}
            initialCafe={suggestState.cafe}
            onAddCafe={addCustomCafe}
            onClose={() => setSuggestState((s) => ({ ...s, open: false }))}
          />
        </Suspense>
      )}
    </AppActionsProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
