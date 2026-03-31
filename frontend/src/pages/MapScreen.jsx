import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Navigation, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { patientMapLocations } from '../utils/dummyData';
import { useLanguage } from '../hooks/useLanguage';

export default function MapScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? patientMapLocations : patientMapLocations.filter((p) => p.severity === filter);
  const severityColors = {
    high: { dot: 'bg-red-500', ring: 'ring-red-200', bg: 'bg-red-50' },
    medium: { dot: 'bg-amber-400', ring: 'ring-amber-200', bg: 'bg-amber-50' },
    low: { dot: 'bg-green-400', ring: 'ring-green-200', bg: 'bg-green-50' },
  };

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
            const x = 15 + (i * 18) % 70;
            const y = 15 + ((i * 23 + 10) % 65);
            const colors = severityColors[p.severity];
            return (
              <motion.button key={p.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1, type: 'spring' }}
                onClick={() => setSelectedPatient(p)} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                <div className={`w-7 h-7 ${colors.dot} rounded-full ring-4 ${colors.ring} flex items-center justify-center shadow-lg`}>
                  <MapPin className="w-3.5 h-3.5 text-white" />
                </div>
              </motion.button>
            );
          })}
          <div className="absolute bottom-3 left-3 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-semibold text-gray-600 flex items-center gap-1">
            <Layers className="w-3 h-3" /> Rampur Area
          </div>
        </div>
      </div>

      {selectedPatient && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mx-5 mt-4 bg-white rounded-2xl p-4 shadow-card border-l-4"
          style={{ borderLeftColor: selectedPatient.severity === 'high' ? '#ef4444' : selectedPatient.severity === 'medium' ? '#f59e07' : '#22c55e' }}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">{selectedPatient.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{selectedPatient.condition}</p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${severityColors[selectedPatient.severity].bg} ${
              selectedPatient.severity === 'high' ? 'text-red-600' : selectedPatient.severity === 'medium' ? 'text-amber-600' : 'text-green-600'
            }`}>{t(selectedPatient.severity).toUpperCase()}</span>
          </div>
          <div className="flex gap-2 mt-3">
            <button className="flex-1 py-2 bg-primary-50 text-primary-600 rounded-xl text-xs font-semibold">{t('viewDetails')}</button>
            <button className="flex-1 py-2 bg-gray-50 text-gray-600 rounded-xl text-xs font-semibold">{t('navigate')}</button>
          </div>
        </motion.div>
      )}

      <div className="px-5 py-4 space-y-2.5">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('nearbyPatients')}</h3>
        {filtered.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
            onClick={() => setSelectedPatient(p)}
            className="bg-white rounded-xl p-3 shadow-card flex items-center gap-3 cursor-pointer hover:shadow-card-hover transition-shadow">
            <div className={`w-3 h-3 rounded-full ${severityColors[p.severity].dot}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
              <p className="text-xs text-gray-500">{p.condition}</p>
            </div>
            <MapPin className="w-4 h-4 text-gray-300" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
