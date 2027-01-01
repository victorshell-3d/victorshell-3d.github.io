import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { appStore } from './store/AppStore';
import { ErrorBoundary } from './components/ErrorBoundary';

import { LandingPage } from './pages/landing/LandingPage';
import { Playground } from './pages/playground/Playground';
import { TestJewelryRoute } from './pages/TestJewelryRoute';

import { PrivacyPolicy } from './pages/legal/PrivacyPolicy';
import { TermsAndConditions } from './pages/legal/TermsAndConditions';
import { NotFound } from './pages/NotFound';

import { AboutUs } from './pages/company/AboutUs';
import { BrandKit } from './pages/company/BrandKit';
import { Contact } from './pages/company/Contact';
import { RefundPolicy } from './pages/legal/RefundPolicy';
import { SportswearSolution } from './pages/solutions/SportswearSolution';
import { WhyVictorShell } from './pages/company/WhyVictorShell';
import { PlatformCapabilities } from './pages/company/PlatformCapabilities';
import { Partners } from './pages/company/Partners';
import { PilotProgram } from './pages/company/PilotProgram';
import { BookDemo } from './pages/company/BookDemo';

const App = observer(() => {
  const { theme } = appStore;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <HelmetProvider>
      <ErrorBoundary>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="/test-jewelry" element={<TestJewelryRoute />} />
            
            <Route path="/login" element={<Navigate to="/pilot" replace />} />
            <Route path="/register" element={<Navigate to="/pilot" replace />} />

            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/brand-kit" element={<BrandKit />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/solutions/sportswear" element={<SportswearSolution />} />
            <Route path="/why-victorshell" element={<WhyVictorShell />} />
            <Route path="/platform-capabilities" element={<PlatformCapabilities />} />
            <Route path="/partners" element={<Partners />} />
            <Route path="/pilot" element={<PilotProgram />} />
            <Route path="/book-demo" element={<BookDemo />} />

            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/terms" element={<TermsAndConditions />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />

            <Route path="/dashboard/*" element={<Navigate to="/pilot" replace />} />

            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </ErrorBoundary>
    </HelmetProvider>
  );
});

export default App;
