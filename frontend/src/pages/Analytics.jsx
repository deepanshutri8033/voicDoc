import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useLanguage } from '../hooks/useLanguage';
import { dashboardAPI } from '../utils/api';

export default function Analytics() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [stats, setStats] = useState(null);
  const [villageStats, setVillageStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, villageData] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getVillageStats()
        ]);
        setStats(statsData);
        setVillageStats(villageData);
      } catch (err) {
        console.error('Failed to fetch analytics data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <Loader2 className="w-8 h-8 text-primary-600" />
        </motion.div>
      </div>
    );
  }

  const kpis = [
    { label: t('totalVisits'), value: stats?.visitsThisMonth || 0, change: `${stats?.statsChange?.visits || 0}%`, up: (stats?.statsChange?.visits || 0) >= 0 },
    { label: t('visitsToday'), value: stats?.visitsToday || 0, change: stats?.visitsToday > 0 ? '+1' : '0', up: true },
    { label: t('riskDetection'), value: `${Math.round(((stats?.highRiskPatients || 0) / (stats?.totalPatients || 1)) * 100)}%`, change: `${stats?.statsChange?.highRisk || 0}%`, up: (stats?.statsChange?.highRisk || 0) <= 0 },
    { label: t('pendingAlerts'), value: stats?.pendingAlerts || 0, change: stats?.statsChange?.alerts || '0', up: true },
  ];

  const diseases = villageStats?.conditionDistribution || [];
  const monthlyTrends = villageStats?.monthlyTrends || [];

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex-1"><h1 className="text-lg font-bold text-gray-900">{t('analytics')}</h1></div>
          <div className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-full text-xs text-gray-600">
            <Calendar className="w-3 h-3" /> {t('thisMonth')}
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-6">
        <div className="grid grid-cols-2 gap-3">
          {kpis.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
              className="bg-white rounded-2xl p-4 shadow-card">
              <p className="text-xs text-gray-500 mb-1">{kpi.label}</p>
              <p className="text-2xl font-bold text-gray-800">{kpi.value}</p>
              <div className={`flex items-center gap-1 mt-1 text-xs font-semibold ${kpi.up ? 'text-green-600' : 'text-red-600'}`}>
                {kpi.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {kpi.change}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('monthlyVisitTrends')}</h3>
          {monthlyTrends.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyTrends}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="visits" fill="#0D6B4B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-xs text-gray-400 italic">No trend data available</div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('performanceTrends')}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={monthlyTrends}>
              <defs>
                <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0D6B4B" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0D6B4B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="visits" stroke="#0D6B4B" fill="url(#perfGrad)" strokeWidth={2.5} dot={{ r: 4, fill: '#0D6B4B' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t('topConditions')}</h3>
          <div className="space-y-3">
            {diseases.length > 0 ? (
              diseases.map((d) => (
                <div key={d.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600">{d.name}</span>
                    <span className="font-semibold text-gray-800">{d.count} {t('cases')}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (d.count / (stats?.totalPatients || 1)) * 100)}%` }} transition={{ duration: 0.8, delay: 0.5 }}
                      className="h-full bg-primary-500 rounded-full" />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-gray-400 italic">No condition data available</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
