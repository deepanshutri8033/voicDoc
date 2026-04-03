import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, AlertTriangle, Check, Search, 
  Users, MessageSquare, Clock, Filter, 
  ChevronRight, Sparkles, Loader2 
} from 'lucide-react';
import { supervisorAPI } from '../../utils/api';

export default function EmergencyMessaging() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    receiverWorkerIds: [],
    priority: 'normal'
  });

  const templates = [
    { title: 'Vaccination Drive', message: 'Urgent: All ASHA workers are requested to complete the pending child immunization list in their respective blocks by tomorrow.', priority: 'urgent' },
    { title: 'Outbreak Alert', message: 'Urgent: Reporting of multiple viral fever cases. Please conduct immediate symptom screening in all houses starting today.', priority: 'emergency' },
    { title: 'Meeting Reminder', message: 'Reminder: Monthly PHC review meeting scheduled at 10:00 AM on Monday. Attendance is mandatory.', priority: 'normal' }
  ];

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

  const handleSend = async (e) => {
    e.preventDefault();
    if (formData.receiverWorkerIds.length === 0) {
      alert('Please select at least one recipient');
      return;
    }

    try {
      setSubmitting(true);
      await supervisorAPI.sendEmergencyMessage(formData);
      alert('Message sent successfully!');
      setFormData({
        title: '',
        message: '',
        receiverWorkerIds: [],
        priority: 'normal'
      });
    } catch (err) {
      alert('Failed to send message: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAll = () => {
    if (formData.receiverWorkerIds.length === workers.length) {
      setFormData({...formData, receiverWorkerIds: []});
    } else {
      setFormData({...formData, receiverWorkerIds: workers.map(w => w._id)});
    }
  };

  const toggleWorker = (id) => {
    setFormData(prev => ({
      ...prev,
      receiverWorkerIds: prev.receiverWorkerIds.includes(id)
        ? prev.receiverWorkerIds.filter(wid => wid !== id)
        : [...prev.receiverWorkerIds, id]
    }));
  };

  const useTemplate = (tpl) => {
    setFormData({
      ...formData,
      title: tpl.title,
      message: tpl.message,
      priority: tpl.priority
    });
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
        <div className="flex items-center gap-3">
          <MessageSquare className="w-5 h-5 text-primary-600" />
          <h1 className="text-lg font-bold text-gray-900">Emergency Broadcast</h1>
        </div>
      </div>

      <div className="px-5 py-6 space-y-8">
        {/* Templates Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Quick Templates</h2>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
            {templates.map((tpl) => (
              <motion.button
                key={tpl.title}
                whileTap={{ scale: 0.95 }}
                onClick={() => useTemplate(tpl)}
                className="flex-shrink-0 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 w-56 text-left"
              >
                <div className={`w-2 h-2 rounded-full mb-3 ${
                  tpl.priority === 'emergency' ? 'bg-red-500' : 
                  tpl.priority === 'urgent' ? 'bg-amber-500' : 'bg-blue-500'
                }`} />
                <h4 className="text-[13px] font-bold text-gray-900 mb-1">{tpl.title}</h4>
                <p className="text-[10px] text-gray-400 line-clamp-2 leading-relaxed">{tpl.message}</p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Message Form */}
        <form onSubmit={handleSend} className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Broadcast To</h2>
              <button 
                type="button" 
                onClick={toggleAll}
                className="text-[10px] font-bold text-primary-600 underline"
              >
                {formData.receiverWorkerIds.length === workers.length ? 'Deselect All' : 'Select Team'}
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {workers.map(worker => (
                <button
                  key={worker._id}
                  type="button"
                  onClick={() => toggleWorker(worker._id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                    formData.receiverWorkerIds.includes(worker._id)
                    ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                    : 'bg-white border-gray-100 text-gray-600'
                  }`}
                >
                  {formData.receiverWorkerIds.includes(worker._id) && <Check className="w-3 h-3" />}
                  {worker.name}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-50 space-y-5">
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Title</label>
              <input 
                required
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Alert Heading..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Priority Level</label>
              <div className="grid grid-cols-3 gap-2">
                {['normal', 'urgent', 'emergency'].map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({...formData, priority: level})}
                    className={`py-2.5 rounded-xl text-[10px] font-black uppercase transition-all border ${
                      formData.priority === level 
                      ? (level === 'emergency' ? 'bg-red-600 border-red-600 text-white' : 
                         level === 'urgent' ? 'bg-amber-500 border-amber-500 text-white' : 
                         'bg-primary-600 border-primary-600 text-white')
                      : 'bg-white border-gray-100 text-gray-400'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Message Content</label>
              <textarea 
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                placeholder="Write your urgent message here..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              className="w-full py-4 bg-gradient-primary text-white font-bold rounded-2xl shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Broadcasting...' : 'Broadcast Message'}
            </motion.button>
          </div>
        </form>

        {/* Note Box */}
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-[11px] text-amber-800 leading-relaxed">
            <span className="font-bold">Attention:</span> Emergency messages will be pushed to all selected ASHA workers' dashboards with a high-priority tag. Please use the "Emergency" level only for critical health breakouts.
          </p>
        </div>
      </div>
    </div>
  );
}
