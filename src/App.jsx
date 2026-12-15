import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import Metadata from './components/Metadata';
import { AppActionsProvider } from './context/AppActions';
import useCustomCafes from './hooks/useCustomCafes';
import useNow from './hooks/useNow';
import { writeFilters } from './utils/discovery';
import cafes from './data/cafes.json';
import Home from './pages/Home';
import About from './pages/About';
import NotFound from './pages/NotFound';

const CafeDetailPage = lazy(() => import('./pages/CafeDetailPage'));
const MoodFinder = lazy(() => import('./components/MoodFinder'));
const SuggestModal = lazy(() => import('./components/SuggestModal'));

function AppContent() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const now = useNow();
  const { customCafes, addCustomCafe } = useCustomCafes();

  const [moodOpen, setMoodOpen] = useState(false);
  const [suggestState, setSuggestState] = useState({ open: false, tab: 'add', cafe: null });

  const allCafes = useMemo(() => [...cafes, ...customCafes], [customCafes]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const openMoodFinder = useCallback(() => setMoodOpen(true), []);
  const openSuggestModal = useCallback((tab = 'add', cafe = null) => {
    setSuggestState({ open: true, tab, cafe });
  }, []);

  const applyMoodFilters = useCallback(
    (patch) => {
      const nextParams = writeFilters(patch);
      const queryString = nextParams.toString();
      navigate(queryString ? `/?${queryString}#discover` : '/#discover');
    },
    [navigate],
  );

  const actions = useMemo(
    () => ({ openMoodFinder, openSuggestModal }),
    [openMoodFinder, openSuggestModal],
  );

  return (
    <AppActionsProvider value={actions}>
      <Metadata />
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Suspense
            fallback={
              <div className="container empty-state" role="status">
                Finding your place…
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cafe/:slug" element={<CafeDetailPage />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      {moodOpen && (
        <Suspense fallback={null}>
          <MoodFinder
            cafes={allCafes}
            now={now}
            onApplyMood={applyMoodFilters}
            onClose={() => setMoodOpen(false)}
          />
        </Suspense>
      )}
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
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
