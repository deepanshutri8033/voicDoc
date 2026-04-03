import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Syringe, MessageCircle, Phone, ChevronRight, Shield, Activity, Calendar, Bell, Mic, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { vaccinationAPI, patientAPI } from '../../utils/api';

export default function CitizenHome() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [upcomingVaccines, setUpcomingVaccines] = useState(0);
  const [healthData, setHealthData] = useState(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setFetching(true);
        const [vax, history] = await Promise.all([
          vaccinationAPI.getUpcoming(),
          patientAPI.getHistory() // This should return the specific patient record for the logged-in citizen
        ]);
        setUpcomingVaccines(vax.length);
        if (history && history.length > 0) {
          setHealthData(history[0]); // Last visit or current record
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setFetching(false);
      }
    };

    if (user) fetchDashboardData();
  }, [user]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const quickActions = [
    { icon: Heart, label: 'My Health', subtitle: 'View records', path: '/citizen/health', color: 'bg-rose-50 text-rose-600', iconBg: 'bg-rose-100' },
    { icon: Syringe, label: 'Vaccinations', subtitle: 'View schedule', path: '/citizen/vaccines', color: 'bg-blue-50 text-blue-600', iconBg: 'bg-blue-100' },
    { icon: MessageCircle, label: 'AI Assistant', subtitle: 'Ask questions', path: '/citizen/ai-help', color: 'bg-purple-50 text-purple-600', iconBg: 'bg-purple-100' },
    { icon: Phone, label: 'Contact ASHA', subtitle: 'Get help', path: '/citizen/asha-chat', color: 'bg-amber-50 text-amber-600', iconBg: 'bg-amber-100' },
  ];

  if (loading || fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 px-5 pt-6 pb-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/4 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/4" />
        
        <div className="relative z-10">
          <p className="text-teal-200 text-sm">{getGreeting()} 👋</p>
          <h1 className="text-2xl font-bold text-white mt-1">{user?.name || 'Citizen'}</h1>
          <p className="text-teal-200 text-xs mt-0.5">{user?.village || 'Rampur Village'}</p>
        </div>
      </div>

      {/* Health Status Card */}
      <div className="px-5 -mt-6 relative z-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-teal-600" /> Health Status
            </h3>
            <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
              healthData?.severity === 'high' || healthData?.severity === 'critical' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
            }`}>
              {healthData?.severity ? (healthData.severity.charAt(0).toUpperCase() + healthData.severity.slice(1)) : 'Healthy'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 bg-teal-50 rounded-xl">
              <Activity className="w-4 h-4 text-teal-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-800">
                {healthData?.vitals?.temperature ? `${healthData.vitals.temperature}` : 'Normal'}
              </p>
              <p className="text-[10px] text-gray-500">Temp</p>
            </div>
            <div className="text-center p-2 bg-blue-50 rounded-xl">
              <Calendar className="w-4 h-4 text-blue-600 mx-auto mb-1" />
              <p className="text-[10px] font-bold text-gray-800 leading-tight">
                {healthData?.updatedAt ? new Date(healthData.updatedAt).toLocaleDateString() : 'No Visit'}
              </p>
              <p className="text-[10px] text-gray-500">Last Check</p>
            </div>
            <div className="text-center p-2 bg-purple-50 rounded-xl">
              <Bell className="w-4 h-4 text-purple-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-800">{upcomingVaccines}</p>
              <p className="text-[10px] text-gray-500">Vaccines Due</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Upcoming Vaccination Banner */}
      {upcomingVaccines > 0 && (
        <div className="px-5 mt-4">
          <motion.div 
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            onClick={() => navigate('/citizen/vaccines')}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-4 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Syringe className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold text-sm">Vaccination Reminder</p>
                <p className="text-blue-200 text-xs mt-0.5">You have {upcomingVaccines} vaccine(s) scheduled</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white/60" />
            </div>
          </motion.div>
        </div>
      )}

      {/* Report Problem - Voice CTA */}
      <div className="px-5 mt-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          onClick={() => navigate('/citizen/record')}
          className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-2xl p-5 cursor-pointer relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/4" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="relative">
              <div className="absolute inset-0 w-14 h-14 rounded-full bg-white/20 animate-ping" />
              <div className="relative w-14 h-14 bg-white/25 backdrop-blur rounded-full flex items-center justify-center">
                <Mic className="w-7 h-7 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-base">Report Health Problem</p>
              <p className="text-teal-100 text-xs mt-0.5">Speak about your symptoms — AI will help</p>
            </div>
            <ChevronRight className="w-5 h-5 text-white/60" />
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 mt-5 pb-8">
        <h3 className="text-sm font-bold text-gray-800 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + i * 0.06 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(action.path)}
                className="bg-white rounded-2xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow border border-gray-50"
              >
                <div className={`w-10 h-10 ${action.iconBg} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${action.color.split(' ')[1]}`} />
                </div>
                <p className="text-sm font-semibold text-gray-800">{action.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{action.subtitle}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ASHA Worker Info Card */}
      <div className="px-5 pb-8">
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50"
        >
          <h3 className="text-sm font-bold text-gray-800 mb-2">Your ASHA Worker</h3>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-teal-700">AS</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-700">{user?.ashaName || 'Meena Devi'}</p>
              <p className="text-xs text-gray-400">{user?.village || 'Rampur Village'}</p>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/citizen/asha-chat')}
              className="px-3 py-1.5 bg-teal-50 text-teal-600 text-xs font-semibold rounded-lg"
            >
              Contact
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
