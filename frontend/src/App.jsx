import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './hooks/useAuth';
import AppLayout from './layout/AppLayout';
import CitizenLayout from './layout/CitizenLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import VoiceRecording from './pages/VoiceRecording';
import AIReview from './pages/AIReview';
import PatientForm from './pages/PatientForm';
import RiskAlerts from './pages/RiskAlerts';
import VillageDashboard from './pages/VillageDashboard';
import Analytics from './pages/Analytics';
import MapScreen from './pages/MapScreen';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import SupervisorDashboard from './pages/SupervisorDashboard';
import CitizenHome from './pages/citizen/CitizenHome';
import HealthRecord from './pages/citizen/HealthRecord';
import VaccinationSchedule from './pages/citizen/VaccinationSchedule';
import CitizenAIAssistant from './pages/citizen/CitizenAIAssistant';
import ASHAChat from './pages/citizen/ASHAChat';
import CitizenProblemForm from './pages/citizen/CitizenProblemForm';
import VisitForm from './pages/VisitForm';
import { SplashScreen, OfflineBanner } from './components/PolishComponents';

// Protected route wrapper
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // Role-based redirect
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'citizen') return <Navigate to="/citizen" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}

// Auto-redirect based on role
function RoleRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'citizen') return <Navigate to="/citizen" replace />;
  return <Navigate to="/" replace />;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      <OfflineBanner />
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      {!showSplash && (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* ASHA / Doctor / Admin routes */}
          <Route path="/" element={
            <ProtectedRoute allowedRoles={['asha', 'doctor', 'admin']}>
              <AppLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Home />} />
            <Route path="record" element={<VoiceRecording />} />
            <Route path="visit-form" element={<VisitForm />} />
            <Route path="review" element={<AIReview />} />
            <Route path="risk-alerts" element={<RiskAlerts />} />
            <Route path="village-dashboard" element={<VillageDashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="map" element={<MapScreen />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="supervisor" element={<SupervisorDashboard />} />
          </Route>

          {/* Citizen routes */}
          <Route path="/citizen" element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <CitizenLayout />
            </ProtectedRoute>
          }>
            <Route index element={<CitizenHome />} />
            <Route path="record" element={<VoiceRecording />} />
            <Route path="visit-form" element={<VisitForm />} />
            <Route path="problem-form" element={<CitizenProblemForm />} />
            <Route path="health" element={<HealthRecord />} />
            <Route path="vaccines" element={<VaccinationSchedule />} />
            <Route path="ai-help" element={<CitizenAIAssistant />} />
            <Route path="asha-chat" element={<ASHAChat />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<RoleRedirect />} />
        </Routes>
      )}
    </>
  );
}
