import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Filter, ArrowRight, Activity, 
  AlertCircle, CheckCircle, Clock, Phone, MapPin 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supervisorAPI } from '../../utils/api';
import { useLanguage } from '../../hooks/useLanguage';

export default function MyAshaWorkers() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, inactive, high-risk

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      const data = await supervisorAPI.getWorkers();
      setWorkers(data);
    } catch (err) {
      console.error('Failed to fetch workers:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredWorkers = workers.filter(worker => {
    const matchesSearch = worker.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         worker.village?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'active') return matchesSearch && worker.isActive;
    if (filter === 'inactive') return matchesSearch && !worker.isActive;
    if (filter === 'high-risk') return matchesSearch && worker.stats?.highRiskCount > 0;
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-20">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <Users className="w-5 h-5 text-primary-600" />
          <h1 className="text-lg font-bold text-gray-900">My ASHA Team</h1>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Search and Filter */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Search by name or village..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>
          <button className="p-2.5 bg-white border border-gray-100 rounded-xl">
            <Filter className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Quick Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {['all', 'active', 'high-risk', 'inactive'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                filter === f 
                ? 'bg-primary-600 border-primary-600 text-white shadow-sm' 
                : 'bg-white border-gray-100 text-gray-600'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1).replace('-', ' ')}
            </button>
          ))}
        </div>

        {/* Team List */}
        <div className="space-y-3">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-3 border-primary-100 border-t-primary-600 rounded-full animate-spin" />
              <p className="text-xs text-gray-500 font-medium">Loading team data...</p>
            </div>
          ) : filteredWorkers.length > 0 ? (
            <AnimatePresence>
              {filteredWorkers.map((worker, i) => (
                <motion.div
                  key={worker._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/supervisor/workers/${worker._id}`)}
                  className="bg-white rounded-3xl p-5 shadow-sm border border-transparent hover:border-primary-100 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                      <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <span className="text-primary-600 text-lg font-bold">
                          {worker.name.charAt(0)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-gray-900 truncate">{worker.name}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <p className="text-[11px] text-gray-500 font-medium">{worker.village || 'No Village Assigned'}</p>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className={`w-1.5 h-1.5 rounded-full ${worker.isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                          <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">
                            {worker.isActive ? 'Online Now' : 'Last sync 2h ago'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300" />
                  </div>

                  {/* Summary Stats */}
                  <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-gray-50">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Activity className="w-3 h-3 text-primary-500" />
                        <span className="text-xs font-bold text-gray-800">{worker.stats?.totalVisits || 0}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-medium uppercase">Total Visits</p>
                    </div>
                    <div className="text-center border-x border-gray-50">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <AlertCircle className={`w-3 h-3 ${worker.stats?.highRiskCount > 0 ? 'text-red-500' : 'text-gray-300'}`} />
                        <span className={`text-xs font-bold ${worker.stats?.highRiskCount > 0 ? 'text-red-600' : 'text-gray-800'}`}>
                          {worker.stats?.highRiskCount || 0}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-medium uppercase">High Risk</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span className="text-xs font-bold text-gray-800">{worker.stats?.pendingTasks || 0}</span>
                      </div>
                      <p className="text-[10px] text-gray-400 font-medium uppercase">Tasks</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="py-20 text-center space-y-2">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                <Users className="w-8 h-8 text-gray-200" />
              </div>
              <h3 className="text-gray-600 font-bold">No workers found</h3>
              <p className="text-xs text-gray-400 px-10">Try adjusting your search or contact the admin to assign ASHA workers to your team.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
