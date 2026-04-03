import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, ShieldAlert, BadgeInfo } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import ChatWindow from '../../components/Chat/ChatWindow';
import socket from '../../utils/socket';

export default function AshaChatSupervisor() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Supervisor info from user record
  const supervisor = {
    _id: user?.supervisorId,
    name: user?.supervisorName || 'My Supervisor',
    role: 'supervisor'
  };

  // roomId = ASHA(user._id) + Supervisor(user.supervisorId) - sorted for consistency
  const participants = [user?._id, supervisor._id].sort();
  const roomId = participants.join('-');

  useEffect(() => {
    socket.connect();
    return () => {
      socket.disconnect();
    };
  }, []);

  if (!user?.supervisorId) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-4">
          <BadgeInfo className="w-8 h-8 text-amber-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">No Supervisor Assigned</h2>
        <p className="text-sm text-gray-500 max-w-xs">
          You haven't been assigned a supervisor yet. Please contact the district administrator to set your assigned supervisor.
        </p>
        <button onClick={() => navigate(-1)} className="mt-8 px-6 py-2 bg-primary-600 text-white rounded-xl font-bold text-sm">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#f8faf9] flex flex-col">
      {/* Navbar */}
      <div className="bg-white px-5 py-4 border-b border-gray-100 flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-gray-900">Communication Hub</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Direct Chat with Supervisor</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate('/risk-alerts')}
          className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center"
        >
          <ShieldAlert className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 p-4 overflow-hidden">
        <ChatWindow currentUser={user} otherUser={supervisor} roomId={roomId} />
      </div>

      {/* Quick Help Tip */}
      <div className="px-6 py-3 bg-white border-t border-gray-50">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          <p className="text-[10px] text-gray-500 italic">
            Messages are recorded for compliance and medical assessment auditing.
          </p>
        </div>
      </div>
    </div>
  );
}
