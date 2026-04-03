import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Save, Sparkles, FileText, User, Clock, Activity,
  AlertTriangle, Heart, CheckCircle2, Mic, Loader2
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import SymptomInput from '../../components/SymptomInput';
import { alertAPI } from '../../utils/api';

export default function CitizenProblemForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const result = location.state?.result;
  const extracted = result?.extractedData || {};

  const parseSymptoms = (symptoms) => {
    if (Array.isArray(symptoms)) {
      return symptoms
        .map(item => typeof item === 'object' ? (item.symptom || item.name || "") : item)
        .filter(Boolean);
    }
    if (typeof symptoms === 'string' && symptoms.trim()) {
      return symptoms.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [];
  };

  const [formData, setFormData] = useState({
    patient_name: extracted.patientName || user?.name || '',
    age: extracted.age || '',
    gender: extracted.gender || '',
    symptoms: parseSymptoms(extracted.symptoms),
    duration: extracted.duration || '',
    condition: extracted.condition || '',
    severity: extracted.severity || 'low',
    description: result?.transcript || '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (!user?._id) {
        throw new Error('User not found. Please log in again.');
      }

      // Create an alert for the ASHA worker
      await alertAPI.create({
        patient: user._id,
        type: 'report',
        severity: formData.severity,
        message: `${formData.patient_name} reported: ${formData.condition || 'General health concern'}`,
        symptoms: formData.symptoms,
        metadata: {
          duration: formData.duration,
          description: formData.description
        }
      });

      setSubmitted(true);
      setTimeout(() => {
        navigate('/citizen');
      }, 2500);
    } catch (err) {
      console.error('Failed to submit report:', err);
      setError('Failed to send report. Please try again or contact your ASHA worker directly.');
      setSubmitting(false);
    }
  };

  const severityConfig = {
    low: { color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle2, label: 'Low' },
    medium: { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: AlertTriangle, label: 'Medium' },
    high: { color: 'bg-red-100 text-red-700 border-red-200', icon: AlertTriangle, label: 'High' },
    critical: { color: 'bg-red-200 text-red-800 border-red-300', icon: AlertTriangle, label: 'Critical' },
  };

  const currentSeverity = severityConfig[formData.severity] || severityConfig.low;
  const SeverityIcon = currentSeverity.icon;

  // Success screen
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#f0f7f4] flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }}
          className="w-24 h-24 bg-teal-100 rounded-3xl flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="w-12 h-12 text-teal-600" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="text-xl font-bold text-gray-800 mb-2"
        >
          Problem Reported! 🎉
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="text-sm text-gray-500 text-center max-w-xs"
        >
          Your health problem has been recorded. Your ASHA worker will be notified and will contact you soon.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          className="mt-6 flex gap-1"
        >
          {[0, 1, 2].map(i => (
            <motion.div key={i} className="w-2.5 h-2.5 bg-teal-400 rounded-full"
              animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f7f4] pb-10">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-500 to-teal-700 px-5 py-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-white/80">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div>
            <h1 className="text-lg font-bold text-white">Report Health Problem</h1>
            <p className="text-teal-200 text-[10px]">AI-assisted form filling</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-6 space-y-5">
        {/* AI Badge */}
        {result && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-teal-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-teal-900">AI Auto-filled</p>
              <p className="text-xs text-teal-700">Your voice was analyzed by NVIDIA AI</p>
            </div>
          </motion.div>
        )}

        {/* Severity Indicator */}
        {result && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
            className={`flex items-center gap-3 p-4 rounded-2xl border ${currentSeverity.color}`}
          >
            <SeverityIcon className="w-5 h-5" />
            <div className="flex-1">
              <p className="text-sm font-bold">Severity: {currentSeverity.label}</p>
              <p className="text-xs opacity-80">
                {formData.severity === 'high' || formData.severity === 'critical'
                  ? 'Please visit PHC or contact ASHA worker immediately'
                  : 'Your ASHA worker will follow up'}
              </p>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Your Info */}
          <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-teal-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Information</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Your Name</label>
              <input
                type="text"
                name="patient_name"
                value={formData.patient_name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Age</label>
                <input
                  type="text"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g. 35"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Health Problem */}
          <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-teal-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Health Problem</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-2.5 ml-1">What symptoms are you feeling?</label>
              <SymptomInput
                symptoms={formData.symptoms}
                setSymptoms={(newSymptoms) => setFormData({ ...formData, symptoms: newSymptoms })}
                placeholder="e.g. fever, headache, body pain..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Since when?</label>
                <div className="relative">
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 3 days"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                  />
                  <Clock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Possible Condition</label>
                <input
                  type="text"
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  placeholder="AI detected"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                />
              </div>
            </div>

            {/* Severity selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-2 ml-1">How serious does it feel?</label>
              <div className="flex gap-2">
                {['low', 'medium', 'high'].map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setFormData({ ...formData, severity: sev })}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-semibold capitalize transition-all border ${
                      formData.severity === sev
                        ? severityConfig[sev].color
                        : 'bg-gray-50 text-gray-400 border-gray-100'
                    }`}
                  >
                    {sev === 'low' ? '😌 Mild' : sev === 'medium' ? '😟 Moderate' : '🚨 Severe'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Voice Transcript */}
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-teal-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Voice Description</h2>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-sm text-gray-600 italic leading-relaxed">
                "{formData.description || 'No voice description recorded. You can type your problem above.'}"
              </p>
            </div>
          </div>

          {/* Re-record option */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/citizen/record')}
            className="w-full py-3 bg-white text-teal-600 font-semibold rounded-2xl flex items-center justify-center gap-2 border-2 border-teal-200 hover:bg-teal-50 transition-colors"
          >
            <Mic className="w-4 h-4" /> Re-record Voice
          </motion.button>

          {/* Submit */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-4 bg-gradient-to-r from-teal-500 to-teal-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-teal-600/30"
          >
            <Save className="w-5 h-5" /> Submit Problem Report
          </motion.button>
        </form>
      </div>
    </div>
  );
}
