import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { villageHealthData } from '../utils/dummyData';
import { useLanguage } from '../hooks/useLanguage';

const weeklyData = [
  { day: 'Mon', visits: 18, alerts: 2 },
  { day: 'Tue', visits: 22, alerts: 1 },
  { day: 'Wed', visits: 15, alerts: 3 },
  { day: 'Thu', visits: 28, alerts: 0 },
  { day: 'Fri', visits: 24, alerts: 2 },
  { day: 'Sat', visits: 20, alerts: 1 },
  { day: 'Sun', visits: 12, alerts: 0 },
];
const performanceData = [
  { week: 'W1', score: 72 }, { week: 'W2', score: 78 }, { week: 'W3', score: 85 },
  { week: 'W4', score: 82 }, { week: 'W5', score: 88 }, { week: 'W6', score: 92 },
];

export default function Analytics() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const kpis = [
    { label: t('totalVisits'), value: '1,284', change: '+12%', up: true },
    { label: t('avgDaily'), value: '21', change: '+3', up: true },
    { label: t('riskDetection'), value: '94%', change: '+2%', up: true },
    { label: t('responseTime'), value: '18m', change: '-5m', up: true },
  ];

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
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('weeklyVisits')}</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="visits" fill="#0D6B4B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="alerts" fill="#f59e07" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">{t('performanceScore')}</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0D6B4B" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0D6B4B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="score" stroke="#0D6B4B" fill="url(#perfGrad)" strokeWidth={2.5} dot={{ r: 4, fill: '#0D6B4B' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl p-4 shadow-card">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t('topConditions')}</h3>
          <div className="space-y-3">
            {villageHealthData.diseases.slice(0, 5).map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">{d.name}</span>
                  <span className="font-semibold text-gray-800">{d.count} {t('cases')}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${d.percentage}%` }} transition={{ duration: 0.8, delay: 0.5 }}
                    className="h-full bg-primary-500 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
