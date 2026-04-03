import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Users, Search, MessageSquare, 
  ChevronRight, Circle, Filter, MoreVertical,
  Loader2, UserCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supervisorAPI } from '../../utils/api';
import ChatWindow from '../../components/Chat/ChatWindow';
import socket from '../../utils/socket';

export default function SupervisorChatPanel() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchWorkers();
    socket.connect();

    // Notify presence
    socket.emit('user_online', user?._id);

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const filteredWorkers = workers.filter(w => 
    w.name.toLowerCase().includes(search.toLowerCase()) || 
    w.village?.toLowerCase().includes(search.toLowerCase())
  );

  const getRoomId = (workerId) => {
    return [user?._id, workerId].sort().join('-');
  };

  return (
    <div className="h-screen bg-[#f8faf9] flex overflow-hidden">
      {/* Sidebar: Worker List */}
      <div className={`w-full md:w-80 flex-shrink-0 bg-white border-r border-gray-100 flex flex-col transition-all ${selectedWorker ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-5 border-b border-gray-50 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3 mb-5">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/supervisor')} className="text-gray-400">
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            <h1 className="text-lg font-bold text-gray-900">Team Chat</h1>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search ASHA worker or village..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 transition-all outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-40 opacity-40">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <p className="text-[10px] font-bold uppercase tracking-widest">Loading Team...</p>
            </div>
          ) : filteredWorkers.length > 0 ? (
            filteredWorkers.map((worker) => (
              <motion.button
                key={worker._id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedWorker(worker)}
                className={`w-full p-4 flex items-center gap-3 rounded-2xl transition-all ${
                  selectedWorker?._id === worker._id 
                    ? 'bg-primary-50 shadow-sm border border-primary-100' 
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <div className="relative">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    selectedWorker?._id === worker._id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <UserCircle className="w-6 h-6" />
                  </div>
                  <Circle className="absolute -bottom-1 -right-1 w-3.5 h-3.5 fill-green-500 text-white stroke-2" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <h4 className="text-sm font-bold text-gray-800 truncate">{worker.name}</h4>
                  <p className="text-[10px] text-gray-500 font-medium truncate uppercase tracking-tight">
                    {worker.village || 'Village Name'} Sector
                  </p>
                </div>
                <ChevronRight className={`w-4 h-4 ${selectedWorker?._id === worker._id ? 'text-primary-600' : 'text-gray-300'}`} />
              </motion.button>
            ))
          ) : (
            <div className="p-8 text-center opacity-30">
              <Users className="w-8 h-8 mx-auto mb-2" />
              <p className="text-xs font-bold">No workers found</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`flex-1 flex flex-col bg-[#f8faf9] relative ${!selectedWorker ? 'hidden md:flex' : 'flex'}`}>
        {selectedWorker ? (
          <div className="h-full flex flex-col">
            {/* Mobile Header for Chat */}
            <div className="md:hidden bg-white px-5 py-3 border-b border-gray-100 flex items-center gap-3">
              <button onClick={() => setSelectedWorker(null)} className="text-gray-400">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="font-bold text-sm text-gray-800">{selectedWorker.name}</h2>
            </div>
            
            <div className="flex-1 p-4 md:p-6 overflow-hidden">
              <ChatWindow 
                currentUser={user} 
                otherUser={selectedWorker} 
                roomId={getRoomId(selectedWorker._id)} 
              />
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-12">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mb-6 border border-gray-50">
              <MessageSquare className="w-10 h-10 text-primary-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Select a Conversation</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              Choose an ASHA worker from the left to start a real-time consultation or provide clinical guidance.
            </p>
            
            <div className="mt-8 grid grid-cols-2 gap-3 w-full max-w-sm">
              <div className="p-4 bg-white rounded-2xl border border-gray-100 text-left">
                <div className="w-8 h-8 bg-green-50 text-green-600 rounded-lg flex items-center justify-center mb-3">
                  <Circle className="w-4 h-4 fill-current" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Status</p>
                <p className="text-xs font-bold text-gray-800">12 Online Now</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-gray-100 text-left">
                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-3">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Activity</p>
                <p className="text-xs font-bold text-gray-800">5 New Replies</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
