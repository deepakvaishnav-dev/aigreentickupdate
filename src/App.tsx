import { useState, useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from '@/redux/store';
import Navbar from '@/components/Navbar';
import ProtectedRoutes, { PublicRoutes } from './components/ProtectedRoutes';
import LoadingAnimation from './components/LoadingAnimation';
import ErrorBoundary from './components/ErrorBoundary';



// Lazy load components for better performance
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('@/components/dashboard/Dashboard'));
const PhonebookContacts = lazy(() => import('@/components/PhonebookContacts'));
const CampaignLayout = lazy(() => import('./components/campaigns/CampaignLayout'));
const CompleteWhatsAppCRM = lazy(
  () => import('./components/chatbots/WhatsappChatbotFlow')
);
const ApiDocs = lazy(() => import('./components/ApiDocs'));
const Inbox = lazy(() => import('./components/inbox/Inbox'));
const ProfilePage = lazy(() => import('./components/ProfilePage'));
const UserManagement = lazy(
  () => import('./components/usermanagement/UserManagement')
);
const UserSettings = lazy(() => import('./components/settings/Settings'));

// Campaign subroute components
const TemplateLibrary = lazy(
  () => import('./components/campaigns/TemplateLibrary')
);
const YourTemplates = lazy(
  () => import('./components/campaigns/YourTemplates')
);
const CampaignHistory = lazy(
  () => import('./components/campaigns/CampaignHistory')
);
const ScheduledCampaign = lazy(
  () => import('./components/campaigns/ScheduledCampaign')
);
const CampaignDashboard = lazy(()=>import('./components/campaigns/CampaignDashboard'))

// Route configuration for better maintainability
const protectedRoutes = [
  { path: '/dashboard', component: Dashboard },
  { path: '/inbox', component: Inbox },
  { path: '/api-docs', component: ApiDocs },
  { path: '/chatbots', component: CompleteWhatsAppCRM },
  { path: '/phonebook', component: PhonebookContacts },
  { path: '/user/profile', component: ProfilePage },
  { path: '/users', component: UserManagement },
  { path: '/settings', component: UserSettings },
];

// Layout wrapper component
const AuthenticatedLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="transition-all duration-200">{children}</main>
    </div>
  );
};

// Loading fallback component
const PageLoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
  </div>
);

// Error fallback component
const ErrorFallback = ({ error, resetErrorBoundary }) => (
  <div className="flex flex-col items-center justify-center min-h-[400px] p-4">
    <div className="text-center">
      <h2 className="text-xl font-semibold text-gray-900 mb-2">
        Something went wrong
      </h2>
      <p className="text-gray-600 mb-4">
        We're sorry, but something unexpected happened.
      </p>
      <button
        onClick={resetErrorBoundary}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
      >
        Try again
      </button>
    </div>
  </div>
);

function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  // Handle initial app loading
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Simulate app initialization (check auth, load configs, etc.)
        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        setIsInitialLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Show initial loading screen
  if (isInitialLoading) {
    return <LoadingAnimation />;
  }

  return (
    <ErrorBoundary fallback={ErrorFallback}>
      <div className="App">
        <Suspense fallback={<LoadingAnimation />}>
          <Routes>
            {/* Public Routes */}
            <Route
              path="/login"
              element={
                <PublicRoutes>
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Login />
                  </Suspense>
                </PublicRoutes>
              }
            />

            {/* Protected Routes */}
            {protectedRoutes.map(({ path, component: Component }) => (
              <Route
                key={path}
                path={path}
                element={
                  <ProtectedRoutes>
                    <AuthenticatedLayout>
                      <Suspense fallback={<PageLoadingFallback />}>
                        <Component />
                      </Suspense>
                    </AuthenticatedLayout>
                  </ProtectedRoutes>
                }
              />
            ))}

            {/* Campaign Routes with Nested Structure */}
            <Route
              path="/campaigns"
              element={
                <ProtectedRoutes>
                  <AuthenticatedLayout>
                    <Suspense fallback={<PageLoadingFallback />}>
                      <CampaignLayout />
                    </Suspense>
                  </AuthenticatedLayout>
                </ProtectedRoutes>
              }
            >
              {/* Nested Campaign Routes */}

              <Route
                index
              
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <YourTemplates />
                  </Suspense>
                }
              />
              <Route
                path="template-library"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <TemplateLibrary />
                  </Suspense>
                }
              />
              <Route
                path="campaign-dashboard"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <CampaignDashboard />
                  </Suspense>
                }
              />
              <Route
                index
                path="your-templates"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <YourTemplates />
                  </Suspense>
                }
              />
              <Route
                path="campaigns-history"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <CampaignHistory />
                  </Suspense>
                }
              />
              <Route
                path="scheduled-campaigns"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <ScheduledCampaign />
                  </Suspense>
                }
              />
              {/* Default redirect to first tab */}
              <Route
                index
                element={<Navigate to="template-library" replace />}
              />
            </Route>

            {/* Default redirects */}
            <Route
              path="/"
              element={
                <Navigate
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  replace
                />
              }
            />

            {/* Catch-all route */}
            <Route
              path="*"
              element={
                <Navigate
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  replace
                />
              }
            />
          </Routes>
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}

export default App;
