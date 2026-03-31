import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mic, Bell, ChevronRight, Sparkles } from 'lucide-react';
import { StatCard, VisitCard, SectionHeader } from '../components/UIComponents';
import { dashboardStats, recentVisits } from '../utils/dummyData';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export default function Home() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user } = useAuth();

  // Get initials from user name
  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white px-5 pt-4 pb-4 border-b border-gray-100">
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
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </motion.button>
            <motion.div
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/profile')}
              className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center cursor-pointer"
            >
              <span className="text-white text-sm font-bold">{getInitials(user?.name)}</span>
            </motion.div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard value={dashboardStats.visitsToday} label={t('visitsToday')} color="primary" />
          <StatCard value={dashboardStats.alertsSent} label={t('alertsSent')} color="danger" />
          <StatCard value={dashboardStats.thisMonth} label={t('thisMonth')} color="accent" />
        </div>
      </div>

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

      {/* Recent Visits */}
      <div className="px-5 pb-6">
        <SectionHeader title={t('recentVisits')} action={t('viewAll')} onAction={() => navigate('/notifications')} />
        <div className="space-y-3">
          {recentVisits.slice(0, 4).map((visit, i) => (
            <motion.div key={visit.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <VisitCard visit={visit} onClick={() => navigate('/review')} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-5 pb-8">
        <SectionHeader title={t('quickActions')} />
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: t('riskAlerts'), emoji: '🚨', path: '/risk-alerts', count: dashboardStats.highRiskPatients },
            { label: t('followUps'), emoji: '📅', path: '/notifications', count: dashboardStats.pendingFollowups },
            { label: t('analytics'), emoji: '📊', path: '/analytics' },
            { label: t('mapView'), emoji: '🗺️', path: '/map' },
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
                {action.count && <p className="text-xs text-gray-400">{action.count} {t('pending')}</p>}
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
