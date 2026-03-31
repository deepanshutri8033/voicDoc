import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, AlertTriangle, CheckCircle2, Clock, Send } from 'lucide-react';
import { SeverityBar } from '../components/UIComponents';
import { riskAlerts } from '../utils/dummyData';
import { useLanguage } from '../hooks/useLanguage';

export default function RiskAlerts() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const statusConfig = {
    pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', label: t('pending') },
    sent: { icon: Send, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Sent' },
    acknowledged: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', label: '✓' },
  };

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{t('riskAlerts')}</h1>
            <p className="text-xs text-gray-500">{riskAlerts.length} {t('activeAlerts')}</p>
          </div>
          <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
        </div>
      </div>

      <div className="px-5 py-3">
        <div className="flex gap-2">
          {['high', 'medium', 'low'].map((sev) => {
            const count = riskAlerts.filter((a) => a.severity === sev).length;
            const colors = {
              high: 'bg-red-50 text-red-600 border-red-200',
              medium: 'bg-amber-50 text-amber-600 border-amber-200',
              low: 'bg-green-50 text-green-600 border-green-200',
            };
            return (
              <div key={sev} className={`flex-1 text-center py-2 rounded-xl border text-xs font-semibold ${colors[sev]}`}>
                {count} {t(sev)}
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-5 space-y-4 pb-6">
        {riskAlerts.map((alert, i) => {
          const status = statusConfig[alert.status];
          const StatusIcon = status.icon;
          return (
            <motion.div key={alert.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl shadow-card overflow-hidden">
              <div className={`h-1 ${alert.severity === 'high' ? 'bg-red-500' : alert.severity === 'medium' ? 'bg-amber-400' : 'bg-green-400'}`} />
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-800">{alert.patientName}</h3>
                    <p className="text-xs text-gray-500">{alert.age} · {alert.gender}</p>
                  </div>
                  <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.color}`}>
                    <StatusIcon className="w-3 h-3" /> {status.label}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {alert.symptoms.map((s, j) => (
                    <span key={j} className="px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-600">{s}</span>
                  ))}
                </div>
                <SeverityBar level={alert.severity} />
                <div className="bg-primary-50 border border-primary-100 rounded-xl p-3">
                  <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-1">{t('actionRequired')}</p>
                  <p className="text-xs text-primary-700">{alert.recommendation}</p>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>📋 {alert.doctor}</span>
                  <span>{alert.timestamp}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
