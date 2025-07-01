import React  , {useState, useEffect} from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Navbar from '@/components/Navbar';
import Dashboard from '@/components/dashboard/Dashboard';
import ChatSection from '@/components/ChatSection';
import PhonebookContacts from '@/components/PhonebookContacts';
import ProtectedRoutes, { PublicRoutes } from './components/ProtectedRoutes';
import BroadcastPage from './components/BroadCast';
import CampaignPage from './pages/CampaignPage';
import CompleteWhatsAppCRM from './components/chatbots/WhatsappChatbotFlow';
import LoadingAnimation from './components/LoadingAnimation';
import ApiDocs from './components/ApiDocs';
// Layout component for authenticated routes
const AuthenticatedLayout = ({ children }) => {
  return (
    <div>
      <Navbar />
      {children}
    </div>
  );
};

function App() {

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading completion
    setTimeout(() => setIsLoading(false), 3000);
  }, []);

  if (isLoading) {
    return <LoadingAnimation />;
  }
  return (
    <Routes>
      {/* Public route - Login page */}
      <Route
        path="/login"
        element={
          <PublicRoutes>
            <Login />
          </PublicRoutes>
        }
      />

      {/* Protected routes with Navbar */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoutes>
            <AuthenticatedLayout>
              <Dashboard />
            </AuthenticatedLayout>
          </ProtectedRoutes>
        }
      />

      <Route
        path="/inbox"
        element={
          <ProtectedRoutes>
            <AuthenticatedLayout>
              <ChatSection />
            </AuthenticatedLayout>
          </ProtectedRoutes>
        }
      />
      <Route
        path="/api-docs"
        element={
          <ProtectedRoutes>
            <AuthenticatedLayout>
           <ApiDocs/>
            </AuthenticatedLayout>
          </ProtectedRoutes>
        }
      />
      <Route
        path="/chatbots"
        element={
          <ProtectedRoutes>
            <AuthenticatedLayout>
             <CompleteWhatsAppCRM/>
            </AuthenticatedLayout>
          </ProtectedRoutes>
        }
      />

      <Route
        path="/phonebook"
        element={
          <ProtectedRoutes>
            <AuthenticatedLayout>
              <PhonebookContacts />
            </AuthenticatedLayout>
          </ProtectedRoutes>
        }
      />
      <Route
        path="/campaigns"
        element={
          <ProtectedRoutes>
            <AuthenticatedLayout>
              <CampaignPage />
            </AuthenticatedLayout>
          </ProtectedRoutes>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Catch all route - redirect to dashboard or login based on auth status */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
