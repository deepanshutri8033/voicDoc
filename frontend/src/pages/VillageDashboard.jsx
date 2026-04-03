import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, Users, AlertTriangle, Activity, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useLanguage } from '../hooks/useLanguage';
import { dashboardAPI } from '../utils/api';

const COLORS = ['#0D6B4B', '#16b57e', '#f59e07', '#ef4444', '#3acd97', '#d97802'];

export default function VillageDashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVillageStats = async () => {
      try {
        setLoading(true);
        const result = await dashboardAPI.getVillageStats();
        setData(result);
      } catch (err) {
        console.error('Failed to fetch village stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVillageStats();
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

  const { villages = [], conditionDistribution = [], monthlyTrends = [] } = data || {};

  // Calculate totals
  const totalPop = villages.reduce((a, v) => a + (v.population || 0), 0);
  const totalRegistered = villages.reduce((a, v) => a + (v.totalPatients || 0), 0);
  const totalHighRisk = villages.reduce((a, v) => a + (v.highRiskCount || 0), 0);
  const avgHealth = villages.length > 0
    ? Math.round(villages.reduce((a, v) => a + (v.healthScore || 80), 0) / villages.length)
    : 0;

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">{t('villageHealth')}</h1>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-6">
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Users, label: t('totalPopulation'), value: totalPop.toLocaleString(), color: 'primary' },
            { icon: Activity, label: t('registered'), value: totalRegistered, color: 'accent' },
            { icon: AlertTriangle, label: t('highRisk'), value: totalHighRisk, color: 'danger' },
            { icon: TrendingUp, label: t('avgHealthScore'), value: `${avgHealth}%`, color: 'primary' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            const bgMap = { primary: 'bg-primary-50', accent: 'bg-accent-50', danger: 'bg-red-50' };
            const textMap = { primary: 'text-primary-600', accent: 'text-accent-600', danger: 'text-red-600' };
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl p-4 shadow-card">
                <div className={`w-8 h-8 ${bgMap[stat.color]} rounded-lg flex items-center justify-center mb-2`}>
                  <Icon className={`w-4 h-4 ${textMap[stat.color]}`} />
                </div>
                <p className="text-xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('monthlyVisits')}</h3>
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
            <div className="h-[180px] flex items-center justify-center text-xs text-gray-400 italic">No visit data available yet</div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('diseaseDistribution')}</h3>
          {conditionDistribution.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie data={conditionDistribution} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="count" stroke="none">
                    {conditionDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1.5 overflow-hidden">
                {conditionDistribution.slice(0, 5).map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-gray-600 flex-1 truncate">{d.name}</span>
                    <span className="font-semibold text-gray-800">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[120px] flex items-center justify-center text-xs text-gray-400 italic">No disease data available yet</div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t('villageOverview')}</h3>
          <div className="space-y-2.5">
            {villages.length > 0 ? (
              villages.map((v) => (
                <div key={v.name} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{v.name}</p>
                    <p className="text-[10px] text-gray-500">Pop: {v.population || '—'} · {t('patients')}: {v.totalPatients}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold ${(v.healthScore || 80) >= 80 ? 'text-green-600' : (v.healthScore || 80) >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                      {v.healthScore || 80}%
                    </div>
                    <p className="text-[10px] text-gray-400">{t('healthScore')}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-gray-400 italic py-4">No villages registered yet</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
