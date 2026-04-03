import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Mic, Bell, ChevronRight, Sparkles, Loader2, 
  ShieldAlert, Calendar, MessageSquare, MapPin 
} from 'lucide-react';
import { StatCard, VisitCard, SectionHeader } from '../components/UIComponents';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { dashboardAPI, patientAPI, supervisorAPI } from '../utils/api';
import VoiceAssistant from '../components/VoiceAssistant';

export default function Home() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [recentVisits, setRecentVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Role-based redirection
  useEffect(() => {
    if (!loading && user?.role === 'supervisor') {
      navigate('/supervisor', { replace: true });
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, patientsData] = await Promise.all([
          dashboardAPI.getStats(),
          patientAPI.getAll('limit=5&sort=-updatedAt')
        ]);
        
        setStats(statsData);
        setRecentVisits(patientsData.map(p => ({
          id: p._id,
          patientName: p.name,
          condition: p.conditions?.[0] || 'Checkup',
          duration: '', 
          type: p.isHighRisk ? 'Emergency sent' : 'Routine',
          time: p.updatedAt ? new Date(p.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
          severity: p.severity || 'low'
        })));

        if (user?.role === 'asha') {
          const [tasksData, messagesData] = await Promise.all([
            supervisorAPI.getAshaTasks(),
            supervisorAPI.getAshaMessages()
          ]);
          setTasks(tasksData);
          setMessages(messagesData);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Get initials from user name
  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f7f4]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <Loader2 className="w-8 h-8 text-primary-600" />
        </motion.div>
      </div>
    );
  }

  const activeAlerts = messages.filter(m => m.priority === 'emergency' || m.priority === 'urgent');

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      {/* Header */}
      <div className="bg-white px-5 pt-4 pb-4 border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-sm text-gray-500">{t('namaste')}</p>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-1">
              {user?.name || 'User'} <Sparkles className="w-4 h-4 text-accent-500" />
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/notifications')}
              className="relative w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center"
            >
              <Bell className="w-5 h-5 text-gray-600" />
              {(stats?.pendingAlerts > 0 || activeAlerts.length > 0) && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
              )}
            </motion.button>
            <motion.div
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/profile')}
              className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center cursor-pointer shadow-sm"
            >
              <span className="text-white text-sm font-bold">{getInitials(user?.name)}</span>
            </motion.div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard value={stats?.visitsToday || 0} label={t('visitsToday')} color="primary" />
          <StatCard value={stats?.alertsToday || 0} label={t('alertsSent')} color="danger" />
          <StatCard value={stats?.visitsThisMonth || 0} label={t('thisMonth')} color="accent" />
        </div>
      </div>

      {/* Emergency Alert Banner (ASHA Only) */}
      {user?.role === 'asha' && activeAlerts.length > 0 && (
        <div className="px-5 pt-4">
          {activeAlerts.map(alert => (
            <motion.div 
              key={alert._id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`p-4 rounded-3xl mb-3 flex items-center gap-3 shadow-lg ${
                alert.priority === 'emergency' 
                ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-red-500/20' 
                : 'bg-gradient-to-r from-amber-500 to-amber-400 text-white shadow-amber-500/20'
              }`}
            >
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <div className="flex-1 min-w-0">
                <h4 className="text-[10px] font-black uppercase tracking-widest opacity-80 mb-0.5">
                  {alert.priority} MESSAGE
                </h4>
                <p className="text-sm font-bold truncate">{alert.title}</p>
                <p className="text-[10px] opacity-90 line-clamp-1">{alert.message}</p>
              </div>
              <ChevronRight className="w-4 h-4 opacity-50" />
            </motion.div>
          ))}
        </div>
      )}

      {/* Voice Record CTA */}
      <div className="px-5 py-8">
        <p className="text-center text-gray-400 text-sm mb-5">{t('tapToRecord')}</p>
        <motion.div className="flex justify-center" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.95 }}>
          <div onClick={() => navigate('/record')} className="relative cursor-pointer">
            <div className="absolute inset-0 w-36 h-36 rounded-full bg-primary-100 animate-pulse-ring" />
            <div className="absolute inset-2 w-32 h-32 rounded-full bg-primary-200/60 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
            <div className="relative w-36 h-36 rounded-full bg-gradient-primary flex items-center justify-center shadow-xl shadow-primary-600/25">
              <Mic className="w-12 h-12 text-white" />
            </div>
          </div>
        </motion.div>
        <p className="text-center font-semibold text-gray-800 mt-5 text-base">{t('startVisitRecording')}</p>
        <p className="text-center text-gray-400 text-xs mt-1">{t('speakIn')}</p>
      </div>

      {/* Supervisor Assignments (ASHA Only) */}
      {user?.role === 'asha' && tasks.length > 0 && (
        <div className="px-5 pb-8">
          <SectionHeader title="Assigned Tasks" action="View All" onAction={() => navigate("/tasks")} />
          <div className="space-y-3">
            {tasks.slice(0, 2).map((task) => (
              <div key={task._id} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-bold text-gray-900 truncate pr-4">{task.title}</h4>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    task.status === 'completed' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {task.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-0 line-clamp-1">{task.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Visits */}
      <div className="px-5 pb-6">
        <SectionHeader title={t('recentVisits')} action={t('viewAll')} onAction={() => navigate('/notifications')} />
        <div className="space-y-3">
          {recentVisits.length > 0 ? (
            recentVisits.map((visit, i) => (
              <motion.div key={visit.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                <VisitCard visit={visit} onClick={() => navigate('/review')} />
              </motion.div>
            ))
          ) : (
            <div className="p-8 bg-white rounded-3xl border border-dashed border-gray-200 text-center shadow-sm">
              <p className="text-sm text-gray-400 italic">No recent visits recorded</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 pb-8">
        <SectionHeader title={t('quickActions')} />
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Supervisor Chat', emoji: '💬', path: '/supervisor-chat' },
            { label: t('riskAlerts'), emoji: '🚨', path: '/risk-alerts', count: stats?.highRiskPatients },
            { label: t('followUps'), emoji: '📅', path: '/notifications', count: stats?.pendingFollowups },
            { label: t('analytics'), emoji: '📊', path: '/analytics' },
          ].map((action, i) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(action.path)}
              className="bg-white rounded-2xl p-4 shadow-card cursor-pointer hover:shadow-card-hover transition-shadow flex items-center gap-3"
            >
              <span className="text-2xl">{action.emoji}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{action.label}</p>
                {action.count > 0 && <p className="text-xs text-red-500 font-bold">{action.count} {t('pending')}</p>}
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </motion.div>
          ))}
        </div>
      </div>
      {/* Floating AI Assistant Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsAiOpen(true)}
        className="absolute bottom-10 right-6 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-600/40 z-50 text-white"
      >
        <Sparkles className="w-6 h-6" />
      </motion.button>

      <VoiceAssistant 
        isOpen={isAiOpen} 
        onClose={() => setIsAiOpen(false)} 
        role="asha"
        userContext={{ stats, recentVisits, tasks }}
      />
    </div>
  );
}
