import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Phone, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { messageAPI, supervisorAPI } from '../../utils/api';
import { Loader2 } from 'lucide-react';

export default function ASHAChat() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [asha, setAsha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const initChat = async () => {
      try {
        setLoading(true);
        // 1. Get ASHA worker for this village
        const recent = await messageAPI.getRecentChats();
        const ashaChat = recent.find(c => c.user.role === 'asha');
        
        if (ashaChat) {
          setAsha(ashaChat.user);
          // 2. Get History
          const history = await messageAPI.getHistory(ashaChat.user._id);
          setMessages(generateDisplayMessages(history));
        } else {
          // Fallback: search for any ASHA in village
          // This is a simplified lookup
        }
      } catch (err) {
        console.error('Failed to init chat:', err);
      } finally {
        setLoading(false);
      }
    };

    initChat();
    
    // Simple polling for new messages
    const interval = setInterval(async () => {
      if (asha?._id) {
        try {
          const history = await messageAPI.getHistory(asha._id);
          setMessages(generateDisplayMessages(history));
        } catch (e) {}
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user]);

  const generateDisplayMessages = (history) => {
    const base = [
      { id: 'sys-1', role: 'system', text: 'You can message your ASHA worker here. She will respond when available.' },
    ];
    return [...base, ...history.map(m => ({
      id: m._id,
      role: m.senderRole,
      text: m.text
    }))];
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !asha) return;

    const text = input.trim();
    setInput('');
    setSending(true);

    try {
      await messageAPI.send(asha._id, text);
      const history = await messageAPI.getHistory(asha._id);
      setMessages(generateDisplayMessages(history));
    } catch (err) {
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f7f4] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-5 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-white/80">
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white">ASHA Worker</h1>
                <p className="text-amber-100 text-[10px] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-300 rounded-full" /> Available
                </p>
              </div>
            </div>
          </div>
          <motion.button whileTap={{ scale: 0.9 }} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
            <Phone className="w-4 h-4 text-white" />
          </motion.button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {loading ? (
             <div className="flex-1 flex items-center justify-center">
               <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
             </div>
        ) : messages.length > 1 ? (
          messages.map((msg) => {
            if (msg.role === 'system') {
              return (
                <div key={msg.id} className="text-center">
                  <span className="text-[10px] text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{msg.text}</span>
                </div>
              );
            }
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'citizen' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${
                  msg.role === 'citizen'
                    ? 'bg-amber-500 text-white rounded-tr-md'
                    : 'bg-white shadow-sm text-gray-700 rounded-tl-md'
                }`}>
                  {msg.role === 'asha' && (
                    <p className="text-[10px] font-semibold text-amber-600 mb-1">ASHA Didi</p>
                  )}
                  {msg.text}
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8 opacity-40">
             <MessageCircle className="w-12 h-12 mb-3" />
             <p className="text-sm font-bold text-gray-800">No messages yet</p>
             <p className="text-xs">Start a conversation with your ASHA worker</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Messages */}
      {messages.length <= 3 && (
        <div className="px-4 pb-2">
          <div className="flex flex-wrap gap-2">
            {['Didi mujhe bukhar hai', 'Mujhe weakness lag rahi hai', 'Check-up kab hoga?', 'Dawai khatam ho gayi'].map((q) => (
              <motion.button
                key={q}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setInput(q); }}
                className="px-3 py-1.5 bg-white border border-amber-200 text-amber-700 rounded-full text-xs font-medium hover:bg-amber-50 transition"
              >
                {q}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 pb-4 pt-2 bg-white border-t border-gray-100">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ASHA didi ko message karein..."
            className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            disabled={!input.trim() || sending}
            className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white disabled:opacity-40 transition"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </motion.button>
        </form>
      </div>
    </div>
  );
}
