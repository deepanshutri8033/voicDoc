import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Activity, Loader2, ArrowRight, 
  MessageSquare, Calendar, AlertCircle, 
  ChevronRight, TrendingUp, ShieldAlert, 
  CheckCircle, Plus, Mic, Sparkles 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useLanguage } from '../hooks/useLanguage';
import { supervisorAPI } from '../utils/api';
import VoiceAssistant from '../components/VoiceAssistant';

export default function SupervisorDashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAiOpen, setIsAiOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [workersData, tasksData] = await Promise.all([
        supervisorAPI.getWorkers(),
        supervisorAPI.getTasks()
      ]);
      setWorkers(workersData);
      setTasks(tasksData);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <Loader2 className="w-8 h-8 text-primary-600" />
        </motion.div>
      </div>
    );
  }

  // Calculate Aggregated Stats
  const totalVisitsToday = workers.reduce((sum, w) => sum + (w.stats?.todayVisits || 0), 0);
  const totalHighRisk = workers.reduce((sum, w) => sum + (w.stats?.highRiskCount || 0), 0);
  const pendingTasks = tasks.filter(t => t.status !== 'completed').length;
  
  const chartData = workers.slice(0, 5).map(w => ({
    name: w.name.split(' ')[0],
    visits: w.stats?.totalVisits || 0
  }));

  const menuItems = [
    { label: 'Record Visit', icon: Mic, path: '/record', color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Manage Team', icon: Users, path: '/supervisor/workers', color: 'bg-blue-50 text-blue-600', count: workers.length },
    { label: 'Team Chat', icon: MessageSquare, path: '/supervisor/chat', color: 'bg-amber-50 text-amber-600' },
    { label: 'Assign Work', icon: Calendar, path: '/supervisor/tasks', color: 'bg-purple-50 text-purple-600', count: pendingTasks },
    { label: 'Emergency', icon: ShieldAlert, path: '/supervisor/messaging', color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-24">
      {/* Header */}
      <div className="bg-white px-5 pt-4 pb-6 border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-black text-gray-900">Supervisor Hub</h1>
            <p className="text-xs text-gray-500 font-medium">PHC Sector Management</p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate('/record')}
              className="w-10 h-10 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100"
            >
              <Mic className="w-5 h-5 text-indigo-600" />
            </motion.button>
            <div className="w-10 h-10 bg-primary-50 rounded-2xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <div className="flex-1 bg-primary-600 rounded-2xl p-4 shadow-lg shadow-primary-500/20 text-white">
            <p className="text-[10px] font-bold text-primary-100 uppercase tracking-widest mb-1">Visits Today</p>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-black">{totalVisitsToday}</span>
              <span className="text-[10px] font-bold mb-1.5">+12% vs yest.</span>
            </div>
          </div>
          <div className="flex-1 bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Pending Risk</p>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-black text-red-600">{totalHighRisk}</span>
              <ShieldAlert className="w-4 h-4 text-red-500 mb-1.5" />
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-6 space-y-8">
        {/* Navigation Menu */}
        <div className="grid grid-cols-1 gap-3">
          {menuItems.map((item, i) => (
            <motion.div
              key={item.label}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(item.path)}
              className="bg-white rounded-3xl p-5 shadow-sm flex items-center justify-between border border-transparent hove:border-primary-100 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-800">{item.label}</h3>
                  <p className="text-[10px] text-gray-400 font-medium">
                    {item.count !== undefined ? `${item.count} items pending` : 'Send broadcast now'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-300" />
            </motion.div>
          ))}
        </div>

        {/* Team Performance Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Team Performance</h3>
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Visits by Worker (Top 5)</p>
            </div>
            <TrendingUp className="w-4 h-4 text-green-500" />
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip cursor={{ fill: '#f8faf9' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="visits" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#0D6B4B' : '#88dfb6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Tasks List Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Active Tasks</h3>
            <button onClick={() => navigate('/supervisor/tasks')} className="text-[10px] font-bold text-primary-600 underline">View Tracking</button>
          </div>
          <div className="space-y-3">
            {tasks.slice(0, 3).map((task) => (
              <div key={task._id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
                <div className={`w-2 h-8 rounded-full ${
                  task.status === 'completed' ? 'bg-green-500' : 
                  task.status === 'overdue' ? 'bg-red-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-gray-800 truncate">{task.title}</h4>
                  <p className="text-[10px] text-gray-400">{task.ashaWorkerId?.name}</p>
                </div>
                <span className="text-[10px] font-black text-gray-400">{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Floating AI Assistant Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsAiOpen(true)}
        className="absolute bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-600/40 z-50 text-white"
      >
        <Sparkles className="w-6 h-6" />
      </motion.button>

      <VoiceAssistant 
        isOpen={isAiOpen} 
        onClose={() => setIsAiOpen(false)} 
        role="supervisor"
        userContext={{ 
          teamStats: { totalVisitsToday, totalHighRisk, pendingTasks },
          workers: workers.map(w => ({ name: w.name, visits: w.stats?.totalVisits })),
          activeTasks: tasks.slice(0, 10)
        }}
      />
    </div>
  );
}
