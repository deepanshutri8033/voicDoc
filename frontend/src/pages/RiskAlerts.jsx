import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, AlertTriangle, CheckCircle2, Clock, Send, Loader2, X, ShieldAlert } from 'lucide-react';
import { SeverityBar } from '../components/UIComponents';
import { useLanguage } from '../hooks/useLanguage';
import { alertAPI, patientAPI } from '../utils/api';
import ClinicalSummary from '../components/ClinicalSummary';

export default function RiskAlerts() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const result = await alertAPI.getAll();
      setAlerts(result.alerts || []);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAdvice = async (advice) => {
    if (!selectedAlert?.patient?._id) return;
    try {
      await patientAPI.update(selectedAlert.patient._id, { doctorAdvice: advice });
      // Update local state to reflect the change if needed, or re-fetch
      await fetchAlerts();
      setSelectedAlert(null);
    } catch (err) {
      console.error('Failed to save advice:', err);
      alert('Failed to save clinical advice. Please try again.');
    }
  };

  const statusConfig = {
    pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', label: t('pending') },
    sent: { icon: Send, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Sent' },
    acknowledged: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', label: '✓' },
    resolved: { icon: CheckCircle2, color: 'text-primary-500', bg: 'bg-primary-50', label: 'Resolved' },
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <Loader2 className="w-8 h-8 text-primary-600" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf9] relative">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{t('riskAlerts')}</h1>
            <p className="text-xs text-gray-500">{alerts.length} {t('activeAlerts')}</p>
          </div>
          <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
        </div>
      </div>

      <div className="px-5 py-3">
        <div className="flex gap-2">
          {['high', 'medium', 'low'].map((sev) => {
            const count = alerts.filter((a) => a.severity === sev).length;
            const colors = {
              high: 'bg-red-50 text-red-600 border-red-200',
              medium: 'bg-amber-50 text-amber-600 border-amber-200',
              low: 'bg-green-50 text-green-600 border-green-200',
            };
            return (
              <div key={sev} className={`flex-1 text-center py-2 rounded-xl border text-xs font-semibold ${colors[sev]}`}>
                {count} {t(sev) || sev}
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-5 space-y-4 pb-6">
        {alerts.length > 0 ? (
          alerts.map((alert, i) => {
            const status = statusConfig[alert.status || 'pending'] || statusConfig.pending;
            const StatusIcon = status.icon;
            return (
              <motion.div 
                key={alert._id} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedAlert(alert)}
                className="bg-white rounded-2xl shadow-card overflow-hidden cursor-pointer border border-transparent hover:border-primary-100 transition-all"
              >
                <div className={`h-1 ${alert.severity === 'high' ? 'bg-red-500' : alert.severity === 'medium' ? 'bg-amber-400' : 'bg-green-400'}`} />
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-gray-800">{alert.patient?.name || 'Unknown Patient'}</h3>
                      <p className="text-xs text-gray-500">
                        {alert.patient?.age || '—'}Y · {alert.patient?.gender || '—'} · {alert.patient?.village || '—'}
                      </p>
                    </div>
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${status.bg} ${status.color}`}>
                      <StatusIcon className="w-3 h-3" /> {status.label}
                    </div>
                  </div>
                  {alert.patient?.symptoms?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {alert.patient.symptoms.slice(0, 3).map((s, j) => (
                        <span key={j} className="px-2.5 py-1 bg-gray-50 border border-gray-100 rounded-lg text-[10px] font-medium text-gray-600">{s}</span>
                      ))}
                      {alert.patient.symptoms.length > 3 && <span className="text-[10px] text-gray-400">+{alert.patient.symptoms.length - 3}</span>}
                    </div>
                  )}
                  <SeverityBar level={alert.severity} />
                  <div className="bg-primary-50/50 border border-primary-100/50 rounded-xl p-3">
                    <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-1">{t('actionRequired') || 'Recommendation'}</p>
                    <p className="text-xs text-primary-800 font-medium line-clamp-2">{alert.recommendation || alert.message}</p>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <span>📋 {alert.assignedDoctor?.name || 'Doctor pending'}</span>
                    <span>{new Date(alert.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="py-12 bg-white rounded-3xl border border-dashed border-gray-200 text-center shadow-sm">
            <p className="text-sm text-gray-400 italic">No risk alerts detected</p>
          </div>
        )}
      </div>

      {/* Clinical Summary Overlay */}
      <AnimatePresence>
        {selectedAlert && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAlert(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: '100%' }} 
              animate={{ y: 0 }} 
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 top-20 bg-[#f8faf9] rounded-t-[40px] z-[70] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="px-6 py-5 bg-white border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center">
                    <ShieldAlert className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h2 className="text-lg font-black text-gray-900">Clinical Review</h2>
                </div>
                <button 
                  onClick={() => setSelectedAlert(null)}
                  className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-6 pb-12">
                <ClinicalSummary 
                  patient={selectedAlert.patient} 
                  initialAdvice={selectedAlert.patient.doctorAdvice}
                  onSaveAdvice={handleSaveAdvice}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
