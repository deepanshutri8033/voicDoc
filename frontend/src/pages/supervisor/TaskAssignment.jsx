import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Calendar, User, AlignLeft, 
  Clock, AlertTriangle, CheckCircle, Search, 
  Users, ChevronDown, Check, Loader2 
} from 'lucide-react';
import { supervisorAPI } from '../../utils/api';

export default function TaskAssignment() {
  const [workers, setWorkers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ashaWorkerIds: [],
    dueDate: '',
    priority: 'medium'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [workersData, tasksData] = await Promise.all([
        supervisorAPI.getWorkers(),
        supervisorAPI.getTasks()
      ]);
      setWorkers(workersData);
      setTasks(tasksData);
    } catch (err) {
      console.error('Failed to fetch task data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.ashaWorkerIds.length === 0) {
      alert('Please select at least one worker');
      return;
    }

    try {
      setSubmitting(true);
      await supervisorAPI.assignTask(formData);
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        ashaWorkerIds: [],
        dueDate: '',
        priority: 'medium'
      });
      fetchData(); // Refresh list
    } catch (err) {
      alert('Failed to assign task: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleWorker = (id) => {
    setFormData(prev => ({
      ...prev,
      ashaWorkerIds: prev.ashaWorkerIds.includes(id)
        ? prev.ashaWorkerIds.filter(wid => wid !== id)
        : [...prev.ashaWorkerIds, id]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-32">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary-600" />
            <h1 className="text-lg font-bold text-gray-900">Task Management</h1>
          </div>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowForm(!showForm)}
            className={`p-2 rounded-full shadow-lg transition-all ${
              showForm ? 'bg-gray-100 text-gray-600' : 'bg-primary-600 text-white'
            }`}
          >
            <Plus className={`w-5 h-5 transition-transform ${showForm ? 'rotate-45' : ''}`} />
          </motion.button>
        </div>
      </div>

      <div className="px-5 py-4">
        <AnimatePresence>
          {showForm && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-8"
            >
              <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-xl border border-primary-50 space-y-5">
                <h2 className="text-sm font-bold text-gray-900 mb-2">Assign New Task</h2>
                
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Title</label>
                  <input 
                    required
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Visit Sunita for follow-up"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Select ASHA Workers</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {workers.map(worker => (
                      <button
                        key={worker._id}
                        type="button"
                        onClick={() => toggleWorker(worker._id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                          formData.ashaWorkerIds.includes(worker._id)
                          ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                          : 'bg-white border-gray-100 text-gray-600'
                        }`}
                      >
                        {formData.ashaWorkerIds.includes(worker._id) && <Check className="w-3 h-3" />}
                        {worker.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Due Date</label>
                    <input 
                      required
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Priority</label>
                    <select 
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Instructions</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Provide specific instructions for the worker..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all"
                  />
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={submitting}
                  className="w-full py-4 bg-gradient-primary text-white font-bold rounded-2xl shadow-lg shadow-primary-500/20 disabled:opacity-50"
                >
                  {submitting ? 'Assigning...' : 'Assign Task'}
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Task Monitoring List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Recent Assignments</h2>
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="w-2 h-2 rounded-full bg-red-500" />
            </div>
          </div>

          <div className="space-y-3">
            {tasks.length > 0 ? tasks.map((task, i) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-3xl p-5 shadow-sm border border-gray-50"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-sm font-bold text-gray-900 line-clamp-1 flex-1 pr-4">{task.title}</h3>
                  <div className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                    task.status === 'completed' ? 'bg-green-50 text-green-700' :
                    task.status === 'overdue' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
                  }`}>
                    {task.status}
                  </div>
                </div>
                
                <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed">
                  {task.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary-50 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-600">
                      {task.ashaWorkerId?.name.charAt(0)}
                    </div>
                    <span className="text-[11px] text-gray-600 font-bold">{task.ashaWorkerId?.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] text-gray-400 font-bold">
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="py-20 text-center opacity-40">
                <Users className="w-12 h-12 mx-auto mb-3" />
                <p className="text-sm font-bold">No tasks found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
