import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, CheckCircle, Clock, 
  ChevronRight, ArrowLeft, Loader2, 
  AlertCircle, Filter 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supervisorAPI } from '../utils/api';

export default function AshaTasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await supervisorAPI.getAshaTasks();
      setTasks(data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (taskId, status) => {
    try {
      await supervisorAPI.updateTaskStatus(taskId, status);
      fetchTasks(); // Refresh
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const filteredTasks = tasks.filter(t => filter === 'all' || t.status === filter);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-24">
      {/* Header */}
      <div className="bg-white px-5 pt-4 pb-4 border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center gap-3 mb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">My Assignments</h1>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['all', 'assigned', 'in progress', 'completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap ${
                filter === f ? 'bg-primary-600 border-primary-600 text-white' : 'bg-white border-gray-100 text-gray-400'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-6 space-y-4">
        {filteredTasks.length > 0 ? (
          <AnimatePresence>
            {filteredTasks.map((task, i) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50 space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-gray-900 mb-1">{task.title}</h3>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] text-gray-400 font-bold uppercase">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    task.status === 'completed' ? 'bg-green-50 text-green-700' : 
                    task.status === 'overdue' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {task.status}
                  </span>
                </div>

                <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100/50">
                  {task.description}
                </p>

                <div className="flex gap-2 pt-2">
                  {task.status !== 'completed' && (
                    <>
                      {task.status === 'assigned' && (
                        <button 
                          onClick={() => handleUpdateStatus(task._id, 'in progress')}
                          className="flex-1 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-[10px] font-black uppercase tracking-tight"
                        >
                          Start Task
                        </button>
                      )}
                      <button 
                        onClick={() => handleUpdateStatus(task._id, 'completed')}
                        className="flex-1 py-2.5 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-tight shadow-lg shadow-primary-600/20"
                      >
                        Mark Completed
                      </button>
                    </>
                  )}
                  {task.status === 'completed' && (
                    <div className="w-full py-2.5 border border-green-200 bg-green-50 text-green-700 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-2">
                      <CheckCircle className="w-3 h-3" /> Task Completed
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <div className="py-20 text-center space-y-3 opacity-40">
            <Calendar className="w-12 h-12 mx-auto" />
            <p className="text-sm font-bold">No tasks found in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}
