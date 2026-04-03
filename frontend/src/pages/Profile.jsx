import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Phone, Calendar, Award, ChevronRight, Settings, LogOut, FileText, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { supervisorAPI, dashboardAPI } from '../utils/api';

export default function Profile() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, logout } = useAuth();

  // Get initials from user name
  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const [pendingTasksCount, setPendingTasksCount] = useState(0);
  const [stats, setStats] = useState({ totalVisits: 0, totalPatients: 0, performanceScore: 0 });

  useEffect(() => {
    if (user?.role === 'asha') {
      fetchTaskCount();
      fetchStats();
    }
  }, [user]);

  const fetchTaskCount = async () => {
    try {
      const tasks = await supervisorAPI.getAshaTasks();
      const pending = tasks.filter(t => t.status !== 'completed').length;
      setPendingTasksCount(pending);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await dashboardAPI.getStats();
      setStats({
        totalVisits: data.totalVisits || 0,
        totalPatients: data.totalPatients || 0,
        performanceScore: data.performanceScore || 0
      });
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { 
      icon: FileText, 
      label: t('myTasks'), 
      subtitle: pendingTasksCount > 0 ? `${pendingTasksCount} ${t('pending')}` : t('noPendingTasks') || 'No pending tasks', 
      path: '/tasks' 
    },
    { icon: FileText, label: t('myRecords'), subtitle: t('totalVisitsLabel').toLowerCase(), path: '/analytics' },
    { icon: Settings, label: t('settings'), subtitle: t('appPreferences'), path: '/settings' },
    { icon: HelpCircle, label: t('helpSupport'), subtitle: t('getAssistance'), path: null },
  ];

  const profileDetails = [
    { icon: MapPin, label: t('village'), value: user?.village || 'Not set' },
    { icon: Phone, label: t('phone'), value: user?.phone || 'Not set' },
    { icon: Calendar, label: t('joined'), value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) : 'Recently' },
  ];

  if (user?.role === 'asha') {
    profileDetails.push({ 
      icon: Award, 
      label: t('supervisor'), 
      value: user.supervisorName || user.supervisorId?.name || t('notAssigned') || 'Not Assigned' 
    });
  }

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="bg-gradient-primary px-5 pt-8 pb-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-60 h-60 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-white/80">
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            <h1 className="text-lg font-bold text-white">{t('profile')}</h1>
            <div className="w-5" />
          </div>
          <div className="text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
              className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center mx-auto mb-3 border-2 border-white/30">
              <span className="text-2xl font-bold text-white">{getInitials(user?.name)}</span>
            </motion.div>
            <h2 className="text-xl font-bold text-white">{user?.name || 'User'}</h2>
            <p className="text-primary-200 text-sm">{user?.role === 'asha' ? 'ASHA Worker' : user?.role === 'doctor' ? 'Doctor' : user?.role === 'supervisor' ? 'Supervisor' : user?.role || 'ASHA Worker'}</p>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl shadow-card p-4 grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xl font-bold text-primary-600">{stats.totalVisits}</p>
            <p className="text-[10px] text-gray-500">{t('totalVisitsLabel')}</p>
          </div>
          <div className="border-x border-gray-100">
            <p className="text-xl font-bold text-accent-600">{stats.totalPatients}</p>
            <p className="text-[10px] text-gray-500">{t('patients')}</p>
          </div>
          <div>
            <p className="text-xl font-bold text-green-600">{stats.performanceScore}%</p>
            <p className="text-[10px] text-gray-500">{t('performance')}</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-4 shadow-card space-y-3">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('details')}</h3>
          {profileDetails.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center"><Icon className="w-4 h-4 text-gray-400" /></div>
                <div className="flex-1">
                  <p className="text-[10px] text-gray-400 uppercase">{item.label}</p>
                  <p className="text-sm text-gray-700 font-medium">{item.value}</p>
                </div>
              </div>
            );
          })}
        </motion.div>

        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          {menuItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.button key={item.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                onClick={() => item.path && navigate(item.path)}
                className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-b-0">
                <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center"><Icon className="w-4 h-4 text-primary-600" /></div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.subtitle}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </motion.button>
            );
          })}
        </div>

        <motion.button whileTap={{ scale: 0.98 }} onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 font-semibold rounded-2xl text-sm">
          <LogOut className="w-4 h-4" /> {t('signOut')}
        </motion.button>
      </div>
    </div>
  );
}
