import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Activity, Thermometer, Scale, Heart, Clock, AlertTriangle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { patientAPI } from '../../utils/api';

export default function HealthRecord() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await patientAPI.getHistory();
        setHistory(data);
      } catch (err) {
        console.error('Failed to fetch health history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const severityColors = {
    low: { bg: 'bg-green-100', text: 'text-green-700', label: '🟢 Healthy' },
    medium: { bg: 'bg-amber-100', text: 'text-amber-700', label: '🟡 Medium Risk' },
    high: { bg: 'bg-red-100', text: 'text-red-700', label: '🔴 High Risk' },
    critical: { bg: 'bg-red-200', text: 'text-red-800', label: '🔴 Critical' },
  };

  const latestVisit = history[0] || null;
  const vitals = latestVisit?.vitals || {};
  const currentSeverity = severityColors[latestVisit?.severity || 'low'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f7f4]">
        <Loader2 className="w-8 h-8 text-rose-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f7f4]">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-500 to-rose-600 px-5 pt-6 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="flex items-center gap-3 mb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-white/80">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-white">My Health Record</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold">{user?.name || 'Patient'}</p>
            <p className="text-rose-200 text-xs">{user?.village || 'Rampur Village'}</p>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-4 relative z-10 space-y-4">
        {/* Risk Status */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm p-4 border border-gray-50"
        >
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Current Risk Status</h3>
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1.5 rounded-full text-sm font-semibold ${currentSeverity.bg} ${currentSeverity.text}`}>
              {currentSeverity.label}
            </div>
            <p className="text-xs text-gray-500 flex-1">
              {latestVisit?.severity === 'high' ? 'Medical follow-up required' : 'Keep up the healthy lifestyle!'}
            </p>
          </div>
        </motion.div>

        {/* Vitals */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-sm p-4 border border-gray-50"
        >
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Latest Vitals</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Thermometer, label: 'Temperature', value: vitals.temperature || '—', unit: '°F', color: 'text-orange-500', bg: 'bg-orange-50' },
              { icon: Scale, label: 'Weight', value: vitals.weight || '—', unit: 'kg', color: 'text-blue-500', bg: 'bg-blue-50' },
              { icon: Activity, label: 'Blood Pressure', value: vitals.bloodPressure || '—', unit: 'mmHg', color: 'text-red-500', bg: 'bg-red-50' },
              { icon: Heart, label: 'Heart Rate', value: vitals.heartRate || '—', unit: 'bpm', color: 'text-purple-500', bg: 'bg-purple-50' },
            ].map((vital) => {
              const Icon = vital.icon;
              return (
                <div key={vital.label} className={`${vital.bg} rounded-xl p-3`}>
                  <Icon className={`w-4 h-4 ${vital.color} mb-1`} />
                  <p className="text-lg font-bold text-gray-800">{vital.value} <span className="text-xs text-gray-400">{vital.unit}</span></p>
                  <p className="text-[10px] text-gray-500">{vital.label}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Conditions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-sm p-4 border border-gray-50"
        >
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            <AlertTriangle className="w-3.5 h-3.5 inline mr-1" /> Conditions & Symptoms
          </h3>
          <div className="flex flex-wrap gap-2">
            {latestVisit?.conditions?.length > 0 ? (
              latestVisit.conditions.map((c, i) => (
                <span key={i} className="px-2.5 py-1 bg-red-50 text-red-600 text-xs font-medium rounded-lg border border-red-100">{c}</span>
              ))
            ) : (
              <p className="text-sm text-gray-400 text-center py-2 w-full">No active conditions recorded</p>
            )}
          </div>
        </motion.div>

        {/* Visit History */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-sm p-4 border border-gray-50 mb-8"
        >
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
            <Clock className="w-3.5 h-3.5 inline mr-1" /> Visit History
          </h3>
          <div className="space-y-3">
            {history.length > 0 ? (
              history.map((visit, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${visit.severity === 'high' ? 'bg-red-400' : 'bg-teal-400'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{new Date(visit.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{visit.notes || 'Routine checkup completed by ASHA worker.'}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 mt-1" />
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">No visit history available.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
