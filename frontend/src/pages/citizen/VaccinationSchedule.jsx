import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Syringe, MapPin, Calendar, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { vaccinationAPI } from '../../utils/api';

export default function VaccinationSchedule() {
  const navigate = useNavigate();
  const [vaccinations, setVaccinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVaccines = async () => {
      try {
        const data = await vaccinationAPI.getMe();
        setVaccinations(data);
      } catch (err) {
        console.error('Failed to fetch vaccinations:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchVaccines();
  }, []);

  const statusConfig = {
    upcoming: { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', label: 'Upcoming', badge: 'bg-blue-100 text-blue-700' },
    completed: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', label: 'Completed', badge: 'bg-green-100 text-green-700' },
    missed: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', label: 'Missed', badge: 'bg-red-100 text-red-700' },
    pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Pending', badge: 'bg-amber-100 text-amber-700' },
  };

  const upcoming = vaccinations.filter(v => ['upcoming', 'pending'].includes(v.status));
  const past = vaccinations.filter(v => !['upcoming', 'pending'].includes(v.status));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f0f7f4]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f7f4]">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 px-5 pt-6 pb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="flex items-center gap-3 mb-2">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-white/80">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-white">Vaccination Schedule</h1>
        </div>
        <p className="text-blue-200 text-xs ml-8">Track your vaccination status and upcoming dates</p>
      </div>

      <div className="px-5 -mt-4 relative z-10 space-y-4">
        {/* Empty State */}
        {!loading && vaccinations.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <Syringe className="w-12 h-12 text-blue-100 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No vaccinations scheduled yet.</p>
          </div>
        )}

        {/* Next Vaccination Card */}
        {upcoming.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-4 border-l-4 border-blue-500"
          >
            <div className="flex items-center gap-2 mb-2">
              <Syringe className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-gray-800">Next Vaccination</h3>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 mt-2">
              <p className="text-base font-bold text-gray-800">💉 {upcoming[0].name} — {upcoming[0].dose}</p>
              <div className="flex items-center gap-2 mt-2">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <p className="text-sm text-blue-700 font-medium">
                  {new Date(upcoming[0].dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <p className="text-sm text-blue-700">{upcoming[0].location || 'PHC Village'}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Upcoming */}
        {upcoming.length > 1 && (
          <div>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 text-center">Remaining Schedule</h3>
            <div className="space-y-2">
              {upcoming.slice(1).map((vax, i) => {
                const config = statusConfig[vax.status] || statusConfig.upcoming;
                return (
                  <motion.div key={vax._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                    className={`bg-white rounded-xl p-3 shadow-sm border ${config.border} flex items-center gap-3`}
                  >
                    <div className={`w-10 h-10 ${config.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Syringe className={`w-5 h-5 ${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800">{vax.name} — {vax.dose}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(vax.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        <span className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {vax.location || 'PHC'}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${config.badge}`}>{config.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Past Vaccinations */}
        {past.length > 0 && (
          <div className="pb-8">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Past Vaccinations</h3>
            <div className="space-y-2">
              {past.map((vax, i) => {
                const config = statusConfig[vax.status] || statusConfig.completed;
                const Icon = config.icon;
                return (
                  <motion.div key={vax._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06 }}
                    className={`bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 ${vax.status === 'completed' ? 'opacity-80' : ''}`}
                  >
                    <div className={`w-10 h-10 ${config.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800">{vax.name} — {vax.dose}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{new Date(vax.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${config.badge}`}>{config.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
