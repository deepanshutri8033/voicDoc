import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Phone, MapPin, Activity, 
  AlertCircle, CheckCircle, Clock, MessageSquare, 
  FileText, Calendar, Plus, User 
} from 'lucide-react';
import { supervisorAPI } from '../../utils/api';

export default function WorkerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary'); // summary, patients, tasks, messages

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await supervisorAPI.getWorkerDetails(id);
      setData(res);
    } catch (err) {
      console.error('Failed to fetch worker details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  const { worker, patients, recentVisits, tasks, messages } = data;

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-5 pt-4 pb-6 sticky top-0 z-40">
        <div className="flex items-center gap-3 mb-6">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">Worker Profile</h1>
        </div>

        <div className="flex gap-4">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary-500/20">
            {worker.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{worker.name}</h2>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-gray-400" />
              <p className="text-xs text-gray-500 font-medium">{worker.village || 'No Village'}</p>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <motion.a whileTap={{ scale: 0.95 }} href={`tel:${worker.phone}`} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-[11px] font-bold">
                <Phone className="w-3 h-3" /> Call Now
              </motion.a>
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-full text-[11px] font-bold">
                ID: {worker._id.substring(worker._id.length - 6).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Quick Grid */}
      <div className="px-5 -mt-3 relative z-50">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Visits', value: recentVisits.length, color: 'primary', icon: Activity },
            { label: 'High Risk', value: patients.filter(p => p.isHighRisk).length, color: 'red', icon: AlertCircle },
            { label: 'Alerts', value: 0, color: 'amber', icon: CheckCircle },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-3 shadow-md border border-gray-50 text-center">
              <div className="w-7 h-7 mx-auto bg-gray-50 rounded-lg flex items-center justify-center mb-1.5">
                <stat.icon className={`w-3.5 h-3.5 text-${stat.color}-500`} />
              </div>
              <p className="text-sm font-black text-gray-800">{stat.value}</p>
              <p className="text-[9px] text-gray-400 font-bold uppercase">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 mt-6">
        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-100 mb-6 pb-0.5">
          {['summary', 'patients', 'tasks'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-sm font-bold pb-3 px-1 transition-all relative ${
                activeTab === tab ? 'text-primary-700' : 'text-gray-400'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {activeTab === tab && (
                <motion.div layoutId="tab-active" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'summary' && (
          <div className="space-y-6">
            {/* Recent Activity */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recent Activity</h3>
                <span className="text-[10px] text-primary-600 font-bold">View All</span>
              </div>
              <div className="space-y-2">
                {recentVisits.map((visit, i) => (
                  <div key={visit._id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {visit.patientName || 'Clinical Recording'}
                      </p>
                      <p className="text-[10px] text-gray-500">{new Date(visit.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-primary-600 capitalize">{visit.language || 'hi'}</p>
                      <p className="text-[10px] text-gray-400">Transcribed</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Messages Received */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Messages Sent to Team</h3>
              <div className="space-y-2">
                {messages.length > 0 ? messages.map((msg, i) => (
                  <div key={msg._id} className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border-amber-500">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-bold text-gray-900">{msg.title}</h4>
                      <p className="text-[9px] text-gray-400">{new Date(msg.createdAt).getHours()}:{new Date(msg.createdAt).getMinutes()}</p>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{msg.message}</p>
                  </div>
                )) : (
                  <p className="text-center py-4 text-xs text-gray-400 italic">No messages sent recently.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Patients Tab */}
        {activeTab === 'patients' && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Registration History</h3>
            {patients.map((p) => (
              <div key={p._id} className="bg-white rounded-2xl p-4 shadow-sm border border-transparent hover:border-primary-100 transition-all">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.isHighRisk ? 'bg-red-50' : 'bg-primary-50'}`}>
                    <User className={`w-5 h-5 ${p.isHighRisk ? 'text-red-600' : 'text-primary-600'}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-gray-900">{p.name}</h4>
                    <p className="text-[11px] text-gray-500">{p.village}</p>
                  </div>
                  {p.isHighRisk && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-black uppercase">High Risk</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Task Monitoring</h3>
              <motion.button 
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/supervisor/tasks')}
                className="p-2 bg-primary-600 text-white rounded-full shadow-lg"
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>
            {tasks.length > 0 ? tasks.map((task) => (
              <div key={task._id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-bold text-gray-900 truncate pr-4">{task.title}</h4>
                  <span className={`px-2 py-1 rounded text-[9px] font-black uppercase ${
                    task.status === 'completed' ? 'bg-green-100 text-green-700' :
                    task.status === 'overdue' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {task.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-4 line-clamp-2">{task.description}</p>
                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span className="text-[10px] text-gray-400 font-bold">{new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    task.priority === 'critical' ? 'bg-red-50 text-red-600' : 'text-gray-500 bg-gray-50'
                  }`}>
                    {task.priority.toUpperCase()}
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-10">
                <p className="text-xs text-gray-400 italic">No tasks assigned yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
