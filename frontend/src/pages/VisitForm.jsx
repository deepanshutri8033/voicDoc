import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Sparkles, FileText, User, Clock, Activity, Thermometer, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import SymptomInput from '../components/SymptomInput';
import { patientAPI } from '../utils/api';
import { saveOfflineData } from '../utils/offlineStorage';

export default function VisitForm() {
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
    patient_name: extracted.patient_name || '',
    symptoms: parseSymptoms(extracted.symptoms),
    duration: extracted.duration || '',
    condition: extracted.condition || '',
    temperature: extracted.vitals?.temperature || '',
    weight: extracted.vitals?.weight || '',
    notes: result?.transcript || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patient_name) {
      setError('Patient name is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const visitData = {
        patient_name: formData.patient_name,
        notes: formData.notes,
        symptoms: formData.symptoms,
        vitals: {
          temperature: formData.temperature,
          weight: formData.weight
        },
        severity: extracted.severity || 'low',
        village: user?.village || '',
        date: new Date()
      };

      // Handle Offline Case
      if (!navigator.onLine) {
        await saveOfflineData('pending_visits', { ...visitData, patientId: 'new' });
        alert('You are offline. Visit saved locally and will sync when connection returns.');
        navigateBasedOnRole();
        return;
      }
      
      // 1. Check for existing patient in this village
      try {
        const response = await patientAPI.getAll(`search=${encodeURIComponent(formData.patient_name)}`);
        const existingPatient = response.patients?.find(
          p => p.name.toLowerCase() === formData.patient_name.toLowerCase()
        );

        if (existingPatient) {
          // 2. Add visit to existing patient
          await patientAPI.addVisit(existingPatient._id, visitData);
        } else {
          // 3. Create new patient with this as first visit
          await patientAPI.create({
            name: formData.patient_name,
            village: user.village,
            severity: extracted.severity || 'low',
            symptoms: formData.symptoms,
            vitals: {
              temperature: formData.temperature,
              weight: formData.weight
            },
            visits: [visitData],
            lastVisitDate: new Date()
          });
        }

        alert('Visit record saved successfully!');
        navigateBasedOnRole();
      } catch (apiErr) {
        // Fallback to offline storage if API fails (e.g. timeout)
        console.error('API submission failed, falling back to offline storage:', apiErr);
        await saveOfflineData('pending_visits', { 
          ...visitData, 
          patientId: 'new',
          village: user.village || visitData.village // Ensure village is captured
        });
        alert('Network error. Visit saved locally and will sync later.');
        navigateBasedOnRole();
      }
    } catch (err) {
      setError(err.message || 'Failed to save visit record');
      console.error('Save error:', err);
    } finally {
      setLoading(false);
    }
  };

  const navigateBasedOnRole = () => {
    if (!user) {
      navigate('/');
      return;
    }
    
    if (user.role === 'citizen') {
      navigate('/citizen');
    } else if (user.role === 'supervisor') {
      navigate('/supervisor');
    } else if (user.role === 'asha') {
      navigate('/');
    } else {
      navigate('/');
    }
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

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-sm">
            {error}
          </div>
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
              <label className="block text-xs font-semibold text-gray-500 mb-2.5 ml-1">Symptoms</label>
              <SymptomInput
                symptoms={formData.symptoms}
                setSymptoms={(newSymptoms) => setFormData({ ...formData, symptoms: newSymptoms })}
                placeholder="Type symptom and press Enter..."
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
            disabled={loading}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-4 bg-gradient-primary text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary-600/30 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            {loading ? 'Saving...' : 'Save Visit Record'}
          </motion.button>
        </form>
      </div>
    </div>
  );
}
