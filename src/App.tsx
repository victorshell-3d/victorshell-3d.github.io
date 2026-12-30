import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { authStore } from './store/auth/AuthStore';
import { appStore } from './store/AppStore';
import { BACKEND_ENABLED } from './config/backend';
import { ErrorBoundary } from './components/ErrorBoundary';

import { LandingPage } from './pages/landing/LandingPage';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Overview } from './pages/dashboard/Overview';
import { Settings } from './pages/dashboard/Settings';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';

import { AdminServices } from './pages/dashboard/admin/AdminServices';
import { AdminPlans } from './pages/dashboard/admin/AdminPlans';
import { AdminPlanEdit } from './pages/dashboard/admin/AdminPlanEdit';
import { AdminUsers } from './pages/dashboard/admin/AdminUsers';
import { AdminAuditor } from './pages/dashboard/admin/AdminAuditor';
import { AdminAnalytics } from './pages/dashboard/admin/AdminAnalytics';
import { AdminLicenseManager } from './pages/dashboard/admin/AdminLicenseManager';
import { MyServices } from './pages/dashboard/MyServices';
import { ApiKeys } from './pages/dashboard/ApiKeys';
import { Playground } from './pages/playground/Playground';
import { TestJewelryRoute } from './pages/TestJewelryRoute';

import { PrivacyPolicy } from './pages/legal/PrivacyPolicy';
import { TermsAndConditions } from './pages/legal/TermsAndConditions';
import { Subscriptions } from './pages/dashboard/Subscriptions';
import { UserPlans } from './pages/dashboard/UserPlans';
import { BillingSandbox } from './pages/dashboard/admin/BillingSandbox';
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
            
            <Route path="/login" element={BACKEND_ENABLED ? <Login /> : <Navigate to="/pilot" replace />} />
            <Route path="/register" element={BACKEND_ENABLED ? <Register /> : <Navigate to="/pilot" replace />} />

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

            <Route path="/dashboard" element={
              BACKEND_ENABLED && authStore.isAuthenticated ? <DashboardLayout /> : <Navigate to={BACKEND_ENABLED ? '/login' : '/pilot'} replace />
            }>
              <Route index element={<Overview />} />
              <Route path="settings" element={<Settings />} />
              <Route path="api-keys" element={<ApiKeys />} />
              <Route path="my-services" element={<MyServices />} />
              <Route path="subscriptions" element={<Subscriptions />} />
              <Route path="plans" element={<UserPlans />} />
              
              {/* Protected Admin Routes */}
              <Route path="admin/services" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminServices /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/plans" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminPlans /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/plans/new" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminPlanEdit /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/plans/:id/edit" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminPlanEdit /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/users" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminUsers /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/auditor" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminAuditor /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/analytics" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminAnalytics /> : <Navigate to="/dashboard" replace />} />
              <Route path="admin/license-manager" element={authStore.user?.role === 'SUPER_ADMIN' ? <AdminLicenseManager /> : <Navigate to="/dashboard" replace />} />
              <Route path="sandbox" element={authStore.user?.role === 'SUPER_ADMIN' ? <BillingSandbox /> : <Navigate to="/dashboard" replace />} />
            </Route>

            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </ErrorBoundary>
    </HelmetProvider>
  );
});

export default App;
