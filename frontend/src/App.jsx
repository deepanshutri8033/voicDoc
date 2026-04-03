import { useState, useEffect } from 'react';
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
import MyAshaWorkers from './pages/supervisor/MyAshaWorkers';
import WorkerDetails from './pages/supervisor/WorkerDetails';
import TaskAssignment from './pages/supervisor/TaskAssignment';
import EmergencyMessaging from './pages/supervisor/EmergencyMessaging';
import TeamAlerts from './pages/supervisor/TeamAlerts';
import TeamReports from './pages/supervisor/TeamReports';
import CitizenHome from './pages/citizen/CitizenHome';
import HealthRecord from './pages/citizen/HealthRecord';
import VaccinationSchedule from './pages/citizen/VaccinationSchedule';
import CitizenAIAssistant from './pages/citizen/CitizenAIAssistant';
import ASHAChat from './pages/citizen/ASHAChat';
import CitizenProblemForm from './pages/citizen/CitizenProblemForm';
import VisitForm from './pages/VisitForm';
import AshaTasks from './pages/AshaTasks';
import AshaChatSupervisor from './pages/asha/AshaChatSupervisor';
import SupervisorChatPanel from './pages/supervisor/SupervisorChatPanel';
import { SplashScreen, OfflineBanner, SuccessToast } from './components/PolishComponents';
import { useSync } from './hooks/useSync';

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
  if (user.role === 'supervisor') return <Navigate to="/supervisor" replace />;
  return <Navigate to="/" replace />;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const { isSyncing, syncStatus } = useSync();
  const [showSyncSuccess, setShowSyncSuccess] = useState(false);

  useEffect(() => {
    if (syncStatus?.success) {
      setShowSyncSuccess(true);
    }
  }, [syncStatus]);

  return (
    <>
      <OfflineBanner />
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      <SuccessToast 
        message={`Successfully synced ${syncStatus?.count} records!`} 
        visible={showSyncSuccess} 
        onClose={() => setShowSyncSuccess(false)} 
      />

      {!showSplash && (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* ASHA / Doctor / Admin / Supervisor routes */}
          <Route path="/" element={
            <ProtectedRoute allowedRoles={['asha', 'doctor', 'admin', 'supervisor']}>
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
            <Route path="tasks" element={<AshaTasks />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            
            {/* Supervisor specific sub-routes */}
            <Route path="supervisor" element={<SupervisorDashboard />} />
            <Route path="supervisor/workers" element={<MyAshaWorkers />} />
            <Route path="supervisor/workers/:id" element={<WorkerDetails />} />
            <Route path="supervisor/tasks" element={<TaskAssignment />} />
            <Route path="supervisor/messaging" element={<EmergencyMessaging />} />
            <Route path="supervisor/alerts" element={<TeamAlerts />} />
            <Route path="supervisor/reports" element={<TeamReports />} />
            <Route path="supervisor/chat" element={<SupervisorChatPanel />} />
            <Route path="supervisor-chat" element={<AshaChatSupervisor />} />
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
