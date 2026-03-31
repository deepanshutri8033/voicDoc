import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Sparkles, FileText, User, Clock, Activity, Thermometer } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function VisitForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const result = location.state?.result;
  const extracted = result?.extractedData || {};

  const [formData, setFormData] = useState({
    patient_name: extracted.patient_name || '',
    symptoms: extracted.symptoms || '',
    duration: extracted.duration || '',
    condition: extracted.condition || '',
    temperature: extracted.vitals?.temperature || '',
    weight: extracted.vitals?.weight || '',
    notes: result?.transcript || ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, send to API. For now, just show success and go back.
    alert('Visit form saved successfully!');
    navigate(user.role === 'citizen' ? '/citizen' : '/');
  };

  return (
    <div className="min-h-screen bg-[#f0f7f4] pb-10">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 py-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">Visit Form</h1>
        </div>
      </div>

      <div className="px-5 py-6 space-y-6">
        {/* AI Success Badge */}
        {result && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-primary-50 border border-primary-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-primary-900">AI Auto-filled</p>
              <p className="text-xs text-primary-700">Data extracted from NVIDIA transcription</p>
            </div>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Patient Section */}
          <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-primary-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Patient Information</h2>
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Patient Name</label>
              <input
                type="text"
                name="patient_name"
                value={formData.patient_name}
                onChange={handleChange}
                placeholder="Enter patient name"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              />
            </div>
          </div>

          {/* Clinical Details */}
          <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-primary-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Clinical Details</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Symptoms</label>
              <textarea
                name="symptoms"
                value={formData.symptoms}
                onChange={handleChange}
                rows="2"
                placeholder="List symptoms..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Duration</label>
                <div className="relative">
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 3 days"
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                  />
                  <Clock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Condition</label>
                <input
                  type="text"
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  placeholder="Primary condition"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Vitals */}
          <div className="bg-white rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="w-4 h-4 text-primary-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Vitals</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Temperature</label>
                <input
                  type="text"
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleChange}
                  placeholder="98.6°F"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 ml-1">Weight</label>
                <input
                  type="text"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="kg"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Original Transcript */}
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-primary-600" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Original Transcript</h2>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-sm text-gray-600 italic leading-relaxed">
                "{formData.notes || 'No transcript available'}"
              </p>
            </div>
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-4 bg-gradient-primary text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30"
          >
            <Save className="w-5 h-5" /> Save Visit Record
          </motion.button>
        </form>
      </div>
    </div>
  );
}
