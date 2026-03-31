import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Bot, User, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function CitizenAIAssistant() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'ai',
      text: `Namaste ${user?.name || ''}! 🙏 Main aapka health assistant hoon. Aap mujhse kuch bhi pooch sakte hain — jaise:\n\n• "Mera health report kya hai?"\n• "Mera vaccination kab hai?"\n• "Mujhe koi risk hai kya?"\n• "Bukhar me kya karna chahiye?"`,
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const quickQuestions = [
    'Mera report kya hai?',
    'Vaccination kab hai?',
    'Mujhe koi risk hai?',
    'Bukhar me kya karun?',
  ];

  const getAIResponse = (question) => {
    const q = question.toLowerCase();
    if (q.includes('report') || q.includes('health') || q.includes('record')) {
      return '📋 Aapka health record abhi tak normal hai. Koi high-risk condition detect nahi hui hai. Agar aapko koi problem feel ho rahi hai, toh apne ASHA worker se zaroor milein.';
    }
    if (q.includes('vaccination') || q.includes('vaccine') || q.includes('tika') || q.includes('dose')) {
      return '💉 Aapka next vaccination jaldi hai. PHC center par jaake vaccine lagwayein. Exact date ke liye "Vaccines" section check karein.';
    }
    if (q.includes('risk') || q.includes('khatr')) {
      return '✅ Abhi aapka risk level LOW hai. Koi risky condition nahi dikhi. Agar symptoms hain jaise bukhar, kamzori, ya BP badhna, toh turant ASHA didi ko batayein.';
    }
    if (q.includes('bukhar') || q.includes('fever') || q.includes('temperature')) {
      return '🌡️ Bukhar me:\n1. Paani zyada piyein\n2. ORS ka ghol piyein\n3. Body hamesha thanda rakhein\n4. Agar 2 din se zyada bukhar ho, toh PHC zaroor jayein\n5. Apne ASHA worker ko inform karein';
    }
    if (q.includes('bp') || q.includes('blood pressure') || q.includes('chakkar')) {
      return '💓 BP high hone par:\n1. Namak kam khayein\n2. Stress se bachein\n3. Walk karein roz\n4. Dawai time par lein\n5. Agar bahut zyada chakkar aa rahe hain toh turant hospital jayein';
    }
    if (q.includes('pregnancy') || q.includes('garbh') || q.includes('pregnant')) {
      return '🤰 Pregnancy me dhyan rakhein:\n1. Iron tablet roz lein\n2. Har month checkup karayein\n3. Saaf paani piyein\n4. Agar sujan, BP badhna, ya bleeding ho toh turant hospital jayein\n5. ASHA didi se regular contact rakhein';
    }
    if (q.includes('kamzor') || q.includes('weakness') || q.includes('thakan')) {
      return '💪 Kamzori me:\n1. Protein wali cheezein khayein — daal, anda, doodh\n2. Iron-rich food lein — palak, gur, chana\n3. Paani zyada piyein\n4. Agar kamzori 3 din se zyada ho toh PHC jayein\n5. Blood test karwayein';
    }
    return `🩺 Aapka sawaal samajh gaya main. Abhi is topic par detailed information available nahi hai. Kripya apne ASHA worker se contact karein — wo aapki madad zaroor karengi. Aap "Contact ASHA" section se unse baat kar sakte hain.`;
  };

  const handleSend = (text = input) => {
    if (!text.trim()) return;
    
    const userMsg = { id: Date.now(), role: 'user', text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    // Simulate AI response with delay
    setTimeout(() => {
      const aiResponse = { id: Date.now() + 1, role: 'ai', text: getAIResponse(text) };
      setMessages(prev => [...prev, aiResponse]);
      setTyping(false);
    }, 800 + Math.random() * 700);
  };

  return (
    <div className="min-h-screen bg-[#f0f7f4] flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 px-5 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-white/80">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">AI Health Assistant</h1>
              <p className="text-purple-200 text-[10px]">Ask me anything about your health</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                msg.role === 'ai' ? 'bg-purple-100' : 'bg-teal-100'
              }`}>
                {msg.role === 'ai' ? <Bot className="w-4 h-4 text-purple-600" /> : <User className="w-4 h-4 text-teal-600" />}
              </div>
              <div className={`px-3.5 py-2.5 rounded-2xl text-sm whitespace-pre-line ${
                msg.role === 'ai'
                  ? 'bg-white shadow-sm text-gray-700 rounded-tl-md'
                  : 'bg-teal-600 text-white rounded-tr-md'
              }`}>
                {msg.text}
              </div>
            </div>
          </motion.div>
        ))}
        {typing && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center">
              <Bot className="w-4 h-4 text-purple-600" />
            </div>
            <div className="bg-white px-4 py-2.5 rounded-2xl rounded-tl-md shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q) => (
              <motion.button
                key={q}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSend(q)}
                className="px-3 py-1.5 bg-white border border-purple-200 text-purple-700 rounded-full text-xs font-medium hover:bg-purple-50 transition"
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
            placeholder="Apna sawaal puchein..."
            className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            disabled={!input.trim()}
            className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white disabled:opacity-40 transition"
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
