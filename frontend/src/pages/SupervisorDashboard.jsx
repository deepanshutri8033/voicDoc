import { motion } from 'framer-motion';
import { ArrowLeft, Users, Activity, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { supervisorData } from '../utils/dummyData';
import { useLanguage } from '../hooks/useLanguage';

export default function SupervisorDashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { ashaWorkers, overallStats } = supervisorData;
  const chartData = ashaWorkers.map((w) => ({ name: w.name.split(' ')[0], visits: w.visitsToday, performance: w.performance }));

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{t('supervisorView')}</h1>
            <p className="text-xs text-gray-500">PHC Rampur</p>
          </div>
          <div className="w-8 h-8 bg-purple-50 rounded-full flex items-center justify-center">
            <Users className="w-4 h-4 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4 pb-6">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { value: overallStats.totalVisitsToday, label: t('visitsToday'), color: 'primary' },
            { value: overallStats.totalAlerts, label: t('alerts'), color: 'danger' },
            { value: `${overallStats.avgPerformance}%`, label: t('performance'), color: 'accent' },
          ].map((stat, i) => {
            const bgMap = { primary: 'bg-primary-50 border-primary-200', danger: 'bg-red-50 border-red-200', accent: 'bg-accent-50 border-accent-200' };
            const textMap = { primary: 'text-primary-700', danger: 'text-red-700', accent: 'text-accent-700' };
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
                className={`rounded-2xl border p-3 text-center ${bgMap[stat.color]}`}>
                <p className={`text-xl font-bold ${textMap[stat.color]}`}>{stat.value}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-4 shadow-card flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-primary-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500">{t('populationCovered')}</p>
            <p className="text-2xl font-bold text-gray-800">{overallStats.coveredPopulation.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">{t('workers')}</p>
            <p className="text-2xl font-bold text-primary-600">{overallStats.activeWorkers}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('workerPerformance')}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="performance" fill="#0D6B4B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t('ashaWorkers')}</h3>
          <div className="space-y-2.5">
            {ashaWorkers.map((worker, i) => (
              <motion.div key={worker.name} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl p-4 shadow-card">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-bold">{worker.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{worker.name}</p>
                    <p className="text-xs text-gray-500">{worker.village}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold ${worker.performance >= 85 ? 'text-green-600' : worker.performance >= 75 ? 'text-amber-600' : 'text-red-600'}`}>
                      {worker.performance}%
                    </div>
                    <p className="text-[10px] text-gray-400">{t('score')}</p>
                  </div>
                </div>
                <div className="flex gap-3 mt-3 pt-3 border-t border-gray-50">
                  <div className="flex-1 text-center">
                    <p className="text-sm font-bold text-gray-700">{worker.visitsToday}</p>
                    <p className="text-[10px] text-gray-400">{t('visits')}</p>
                  </div>
                  <div className="flex-1 text-center border-x border-gray-50">
                    <p className="text-sm font-bold text-gray-700">{worker.alertsSent}</p>
                    <p className="text-[10px] text-gray-400">{t('alerts')}</p>
                  </div>
                  <div className="flex-1 text-center">
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full" style={{ width: `${worker.performance}%` }} />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">{t('progress')}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
