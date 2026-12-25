import React, { Suspense, useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { authStore } from './store/auth/AuthStore';
import { appStore } from './store/AppStore';
import { BACKEND_ENABLED } from './config/backend';
import { ErrorBoundary } from './components/ErrorBoundary';

// Lazy loaded pages
const LandingPage = React.lazy(() => import('./pages/landing/LandingPage').then(module => ({ default: module.LandingPage })));
const DashboardLayout = React.lazy(() => import('./components/layout/DashboardLayout').then(module => ({ default: module.DashboardLayout })));
const Overview = React.lazy(() => import('./pages/dashboard/Overview').then(module => ({ default: module.Overview })));
const Settings = React.lazy(() => import('./pages/dashboard/Settings').then(module => ({ default: module.Settings })));
const Login = React.lazy(() => import('./pages/auth/Login').then(module => ({ default: module.Login })));
const Register = React.lazy(() => import('./pages/auth/Register').then(module => ({ default: module.Register })));

const AdminServices = React.lazy(() => import('./pages/dashboard/admin/AdminServices').then(module => ({ default: module.AdminServices })));
const AdminPlans = React.lazy(() => import('./pages/dashboard/admin/AdminPlans').then(module => ({ default: module.AdminPlans })));
const AdminPlanEdit = React.lazy(() => import('./pages/dashboard/admin/AdminPlanEdit').then(module => ({ default: module.AdminPlanEdit })));
const AdminUsers = React.lazy(() => import('./pages/dashboard/admin/AdminUsers').then(module => ({ default: module.AdminUsers })));
const AdminAuditor = React.lazy(() => import('./pages/dashboard/admin/AdminAuditor').then(module => ({ default: module.AdminAuditor })));
const AdminAnalytics = React.lazy(() => import('./pages/dashboard/admin/AdminAnalytics').then(module => ({ default: module.AdminAnalytics })));
const AdminLicenseManager = React.lazy(() => import('./pages/dashboard/admin/AdminLicenseManager').then(module => ({ default: module.AdminLicenseManager })));
const MyServices = React.lazy(() => import('./pages/dashboard/MyServices').then(module => ({ default: module.MyServices })));
const ApiKeys = React.lazy(() => import('./pages/dashboard/ApiKeys').then(module => ({ default: module.ApiKeys })));
const Playground = React.lazy(() => import('./pages/playground/Playground').then(module => ({ default: module.Playground })));
const TestJewelryRoute = React.lazy(() => import('./pages/TestJewelryRoute').then(module => ({ default: module.TestJewelryRoute })));

const PrivacyPolicy = React.lazy(() => import('./pages/legal/PrivacyPolicy').then(module => ({ default: module.PrivacyPolicy })));
const TermsAndConditions = React.lazy(() => import('./pages/legal/TermsAndConditions').then(module => ({ default: module.TermsAndConditions })));
const Subscriptions = React.lazy(() => import('./pages/dashboard/Subscriptions').then(module => ({ default: module.Subscriptions })));
const UserPlans = React.lazy(() => import('./pages/dashboard/UserPlans').then(module => ({ default: module.UserPlans })));
const BillingSandbox = React.lazy(() => import('./pages/dashboard/admin/BillingSandbox').then(module => ({ default: module.BillingSandbox })));
const NotFound = React.lazy(() => import('./pages/NotFound').then(module => ({ default: module.NotFound })));

const AboutUs = React.lazy(() => import('./pages/company/AboutUs').then(module => ({ default: module.AboutUs })));
const BrandKit = React.lazy(() => import('./pages/company/BrandKit').then(module => ({ default: module.BrandKit })));
const Contact = React.lazy(() => import('./pages/company/Contact').then(module => ({ default: module.Contact })));
const RefundPolicy = React.lazy(() => import('./pages/legal/RefundPolicy').then(module => ({ default: module.RefundPolicy })));
const SportswearSolution = React.lazy(() => import('./pages/solutions/SportswearSolution').then(module => ({ default: module.SportswearSolution })));
const WhyVictorShell = React.lazy(() => import('./pages/company/WhyVictorShell').then(module => ({ default: module.WhyVictorShell })));
const PlatformCapabilities = React.lazy(() => import('./pages/company/PlatformCapabilities').then(module => ({ default: module.PlatformCapabilities })));
const Partners = React.lazy(() => import('./pages/company/Partners').then(module => ({ default: module.Partners })));
const PilotProgram = React.lazy(() => import('./pages/company/PilotProgram').then(module => ({ default: module.PilotProgram })));
const BookDemo = React.lazy(() => import('./pages/company/BookDemo').then(module => ({ default: module.BookDemo })));

const LoadingFallback = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-main)' }}>
    <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
  </div>
);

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
          <Suspense fallback={<LoadingFallback />}>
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
          </Suspense>
        </Router>
      </ErrorBoundary>
    </HelmetProvider>
  );
});

export default App;
