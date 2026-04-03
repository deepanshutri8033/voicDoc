import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, Send, Edit3, AlertTriangle, FileText } from 'lucide-react';
import { SymptomTag, SeverityBar, AlertBanner } from '../components/UIComponents';
import { useLanguage } from '../hooks/useLanguage';

export default function AIReview() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  // Get real data from voice processing
  const result = location.state?.result;
  const hasRealData = !!result;

  // If no data is available (direct navigation), we should redirect or show a warning
  if (!hasRealData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9] p-6 text-center">
        <div className="space-y-4 max-w-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">No Data to Review</h2>
          <p className="text-sm text-gray-500">Please record an audio visit first to generate AI clinical notes.</p>
          <button onClick={() => navigate('/')} className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold">
            {t('goToHome')}
          </button>
        </div>
      </div>
    );
  }

  // Parse real data
  const transcript = result.voiceRecord?.transcript || result.transcript || 'No transcript available';
  const extractedData = result.voiceRecord?.extractedData || result.extractedData || {};
  const riskResults = result.riskAnalysis || result.risks || {};

  // Build display data
  const patient = {
    name: extractedData?.patientName || 'Unknown Patient',
    age: extractedData?.age || '—',
    gender: extractedData?.gender || '—',
  };

  const symptoms = (extractedData?.symptoms || []).map(s => ({ 
    label: typeof s === 'string' ? s : s.symptom || s.name || s, 
    icon: '🔹' 
  }));

  const vitals = {
    temperature: extractedData?.vitals?.temperature || extractedData?.temperature || '—',
    weight: extractedData?.vitals?.weight || extractedData?.weight || '—',
    heartRate: extractedData?.vitals?.heartRate || '—',
  };

  const severity = riskResults?.overallRisk || 'low';
  const risks = riskResults?.risks || [];

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">{t('reviewSubmit')}</h1>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* AI Badge */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-50 border border-primary-200 text-primary-700 rounded-full text-sm font-semibold">
          <Sparkles className="w-4 h-4" />
          ✅ AI Structured Clinical Notes
        </motion.div>

        {/* Transcript */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-4 shadow-card">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            <FileText className="w-3.5 h-3.5 inline mr-1" />{t('voiceTranscript')}
          </p>
          <p className="text-sm text-gray-600 italic leading-relaxed">"{transcript}"</p>
        </motion.div>

        {/* Patient Info */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-bold text-primary-600 uppercase tracking-wider">{t('patient')}</p>
            <button className="text-gray-400 hover:text-primary-600"><Edit3 className="w-3.5 h-3.5" /></button>
          </div>
          <p className="text-base font-semibold text-gray-800">{patient.name} · {patient.age} · {patient.gender}</p>
        </motion.div>

        {/* Symptoms */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-4 shadow-card">
          <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-3">{t('symptoms')}</p>
          {symptoms.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {symptoms.map((s, i) => <SymptomTag key={i} label={s.label} icon={s.icon} />)}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No symptoms detected</p>
          )}
        </motion.div>

        {/* Vitals */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-2xl p-4 shadow-card">
          <p className="text-xs font-bold text-primary-600 uppercase tracking-wider mb-3">{t('vitals')}</p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-red-50 rounded-xl p-2">
              <p className="text-lg font-bold text-red-600">{vitals.temperature}</p>
              <p className="text-[10px] text-gray-500">{t('temperature')}</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-2">
              <p className="text-sm font-bold text-amber-600">{vitals.weight}</p>
              <p className="text-[10px] text-gray-500">{t('weight')}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-2">
              <p className="text-lg font-bold text-gray-400">{vitals.heartRate}</p>
              <p className="text-[10px] text-gray-500">{t('heartRate')}</p>
            </div>
          </div>
        </motion.div>

        {/* Severity */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-4 shadow-card">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">{t('severity')}</p>
          <SeverityBar level={severity} />
        </motion.div>

        {/* Risk Alerts (from real data) */}
        {risks.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.33 }}
            className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
              <AlertTriangle className="w-3.5 h-3.5 inline mr-1" /> Risk Alerts
            </p>
            <ul className="space-y-1.5">
              {risks.map((r, i) => (
                <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">•</span>
                  <span><strong>{r.type || r.condition}:</strong> {r.message || r.recommendation}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Alert Banner */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <AlertBanner icon="🚨" variant="warning">
            Submit to save the visit and send structural alerts to the village phc doctor.
          </AlertBanner>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2 pb-4">
          <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={() => navigate('/patient-form')}
            className="flex-1 py-3.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl flex items-center justify-center gap-2">
            <Edit3 className="w-4 h-4" /> {t('edit')}
          </motion.button>
          <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/')}
            className="flex-[2] py-3.5 bg-gradient-primary text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30">
            {t('submitSendAlert')} <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
