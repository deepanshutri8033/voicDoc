import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Navigation, Layers, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { patientAPI } from '../utils/api';

export default function MapScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true);
        const result = await patientAPI.getAll();
        setPatients(result || []);
      } catch (err) {
        console.error('Failed to fetch patients for map:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatients();
  }, []);

  const severityColors = {
    high: { dot: 'bg-red-500', ring: 'ring-red-200', bg: 'bg-red-50' },
    medium: { dot: 'bg-amber-400', ring: 'ring-amber-200', bg: 'bg-amber-50' },
    low: { dot: 'bg-green-400', ring: 'ring-green-200', bg: 'bg-green-50' },
    critical: { dot: 'bg-red-700', ring: 'ring-red-300', bg: 'bg-red-100' },
  };

  const filtered = filter === 'all' ? patients : patients.filter((p) => p.severity === filter);

  if (loading && patients.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <Loader2 className="w-8 h-8 text-primary-600" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf9]">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{t('patientMap')}</h1>
            <p className="text-xs text-gray-500">{filtered.length} {t('patientsTracked')}</p>
          </div>
          <div className="w-8 h-8 bg-primary-50 rounded-full flex items-center justify-center">
            <Navigation className="w-4 h-4 text-primary-600" />
          </div>
        </div>
      </div>

      <div className="px-5 py-3 flex gap-2">
        {['all', 'high', 'medium', 'low'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === f ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>{f === 'all' ? t('all') : t(f)}</button>
        ))}
      </div>

      <div className="mx-5 rounded-2xl overflow-hidden shadow-card bg-white">
        <div className="relative h-64 bg-gradient-to-br from-green-100 via-green-50 to-blue-50">
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {[...Array(8)].map((_, i) => <line key={`h-${i}`} x1="0" y1={i * 32} x2="100%" y2={i * 32} stroke="#d1d5db" strokeWidth="0.5" strokeDasharray="4" />)}
            {[...Array(12)].map((_, i) => <line key={`v-${i}`} x1={i * 32} y1="0" x2={i * 32} y2="100%" stroke="#d1d5db" strokeWidth="0.5" strokeDasharray="4" />)}
          </svg>
          {filtered.map((p, i) => {
            // Using real location or fallback to scatter them visually
            const x = p.location?.lng ? ((p.location.lng - 80.9) * 1000) % 80 + 10 : 15 + (i * 18) % 70;
            const y = p.location?.lat ? ((p.location.lat - 26.8) * 1000) % 70 + 15 : 15 + ((i * 23 + 10) % 65);
            const colors = severityColors[p.severity || 'low'];
            return (
              <motion.button key={p._id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1, type: 'spring' }}
                onClick={() => setSelectedPatient(p)} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                <div className={`w-7 h-7 ${colors.dot} rounded-full ring-4 ${colors.ring} flex items-center justify-center shadow-lg border-2 border-white`}>
                  <MapPin className="w-3.5 h-3.5 text-white" />
                </div>
              </motion.button>
            );
          })}
          <div className="absolute bottom-3 left-3 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-semibold text-gray-600 flex items-center gap-1 shadow-sm">
            <Layers className="w-3 h-3 text-primary-500" /> Rampur Sector
          </div>
        </div>
      </div>

      {selectedPatient && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mx-5 mt-4 bg-white rounded-2xl p-4 shadow-card border-l-4 overflow-hidden"
          style={{ borderLeftColor: (severityColors[selectedPatient.severity || 'low'].dot.split('-')[1] === 'red' ? '#ef4444' : selectedPatient.severity === 'medium' ? '#f59e07' : '#22c55e') }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">{selectedPatient.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {selectedPatient.conditions?.[0] || 'Checkup'} · {selectedPatient.village || 'Rampur'}
              </p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${severityColors[selectedPatient.severity || 'low'].bg} ${
              selectedPatient.severity === 'high' ? 'text-red-600' : selectedPatient.severity === 'medium' ? 'text-amber-600' : 'text-green-600'
            }`}>{t(selectedPatient.severity || 'low').toUpperCase()}</span>
          </div>
          <div className="flex gap-2 mt-3">
            <button className="flex-1 py-2.5 bg-primary-50 text-primary-600 rounded-xl text-xs font-bold active:bg-primary-100 transition-colors">
              {t('viewDetails')}
            </button>
            <button className="flex-1 py-2.5 bg-gray-50 text-gray-600 rounded-xl text-xs font-bold active:bg-gray-100 transition-colors">
              {t('navigate')}
            </button>
          </div>
        </motion.div>
      )}

      <div className="px-5 py-4 space-y-2.5">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('nearbyPatients')}</h3>
        {filtered.length > 0 ? (
          filtered.map((p, i) => (
            <motion.div key={p._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              onClick={() => setSelectedPatient(p)}
              className="bg-white rounded-xl p-3 shadow-card flex items-center gap-3 cursor-pointer hover:shadow-card-hover transition-shadow border border-gray-50">
              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${severityColors[p.severity || 'low'].dot}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                <p className="text-xs text-gray-500 truncate">{p.conditions?.[0] || 'Regular Checkup'}</p>
              </div>
              <MapPin className="w-4 h-4 text-gray-300" />
            </motion.div>
          ))
        ) : (
          <p className="text-center text-xs text-gray-400 italic py-8">No patients matches filter</p>
        )}
      </div>
    </div>
  );
}
