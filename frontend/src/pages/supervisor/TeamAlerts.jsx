import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, User, MapPin, Activity, 
  ChevronRight, Search, Filter, Clock, 
  AlertCircle, History 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { alertAPI, supervisorAPI } from '../../utils/api';

export default function TeamAlerts() {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeamAlerts();
  }, []);

  const fetchTeamAlerts = async () => {
    try {
      setLoading(true);
      // We'll use the existing alerts API but filter by the supervisor's workers if needed
      // For now, supervisors see alerts from their PHC area
      const data = await alertAPI.getAll();
      setAlerts(data);
    } catch (err) {
      console.error('Failed to fetch team alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAlerts = alerts.filter(alert => 
    alert.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    alert.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-24">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            <h1 className="text-lg font-bold text-gray-900">Critical Alerts</h1>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Search by patient or symptoms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-red-500 transition-all font-medium"
          />
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 opacity-50">
              <div className="w-8 h-8 border-3 border-gray-200 border-t-red-500 rounded-full animate-spin" />
              <p className="text-xs font-bold text-gray-500 font-medium">Scanning PHC records...</p>
            </div>
          ) : filteredAlerts.length > 0 ? (
            <AnimatePresence>
              {filteredAlerts.map((alert, i) => (
                <motion.div
                  key={alert._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`bg-white rounded-3xl p-5 shadow-sm border-l-4 ${
                    alert.severity === 'high' ? 'border-red-500 shadow-red-500/5' : 'border-amber-500'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        alert.severity === 'high' ? 'bg-red-50' : 'bg-amber-50'
                      }`}>
                        <User className={`w-5 h-5 ${alert.severity === 'high' ? 'text-red-600' : 'text-amber-600'}`} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-black text-gray-900 truncate">
                          {alert.patient?.name || 'Anonymous Patient'}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">
                            {alert.patient?.village || 'Rampur Sector'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        alert.severity === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {alert.severity} Risk
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 font-medium leading-relaxed mb-4 line-clamp-2">
                    {alert.message}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gray-50 rounded-full flex items-center justify-center text-[10px] font-bold text-gray-400">
                        {alert.createdBy?.name?.charAt(0) || 'A'}
                      </div>
                      <span className="text-[10px] text-gray-400 font-bold">Reported by Team</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-gray-300" />
                        <span className="text-[10px] text-gray-400 font-bold">
                          {new Date(alert.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="py-20 text-center space-y-3">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-gray-600 font-bold italic">No critical alerts found</h3>
              <p className="text-xs text-gray-400 px-10">All patients in your sector are currently stable according to the latest ASHA recordings.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
