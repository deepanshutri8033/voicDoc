import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Phone, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function ASHAChat() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'system',
      text: 'You can message your ASHA worker here. She will respond when available.',
    },
    {
      id: 2,
      role: 'asha',
      text: `Namaste! Main aapki ASHA worker hoon. Aap mujhe yahan message kar sakte hain apni health ke baare me. Main jaldi jawab dungi. 🙏`,
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), role: 'citizen', text: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Auto-reply simulation
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'asha',
        text: 'Main aapka message dekh liya hai. Jaldi aapko milne aaungi. Tab tak paani zyada piyein aur aaram karein. 🙏',
      }]);
    }, 2000);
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
        {messages.map((msg) => {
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
        })}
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
            disabled={!input.trim()}
            className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white disabled:opacity-40 transition"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
