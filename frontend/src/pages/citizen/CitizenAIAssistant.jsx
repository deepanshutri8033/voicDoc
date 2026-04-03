import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Bot, User, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { patientAPI, aiAPI } from '../../utils/api';
import VoiceAssistant from '../../components/VoiceAssistant';

export default function CitizenAIAssistant() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const data = await patientAPI.getHistory();
        setPatientData(data);
      } catch (err) {
        console.error('Failed to fetch patient context:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatientData();
  }, []);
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


  const handleSend = async (text = input) => {
    if (!text.trim()) return;
    
    const userMsg = { id: Date.now(), role: 'user', text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const result = await aiAPI.chat(text);
      const aiResponse = { id: Date.now() + 1, role: 'ai', text: result.response };
      setMessages(prev => [...prev, aiResponse]);
    } catch (err) {
      console.error('AI Error:', err);
      const errorMsg = { 
        id: Date.now() + 1, 
        role: 'ai', 
        text: 'Sorry, I am having trouble connecting right now. Please try again later or contact your ASHA worker.' 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setTyping(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#f0f7f4] flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f0f7f4] flex flex-col items-center justify-center">
      <div className="text-center px-10 mb-10">
        <div className="w-24 h-24 bg-white rounded-[40px] shadow-2xl flex items-center justify-center mx-auto mb-6">
          <Bot className="w-12 h-12 text-indigo-600" />
        </div>
        <h1 className="text-2xl font-black text-gray-900 mb-2">Health Assistant</h1>
        <p className="text-gray-500 text-sm leading-relaxed">
          Namaste {user?.name || ''}! 🙏<br />
          Main aapki database records se up-to-date jankari de sakta hoon.
        </p>
      </div>

      <div className="bg-indigo-600 text-white px-8 py-4 rounded-3xl font-bold shadow-xl shadow-indigo-600/30 active:scale-95 transition-all">
        Tap the Mic below to ask
      </div>

      <VoiceAssistant 
        isOpen={true} 
        onClose={() => navigate(-1)} 
        role="citizen"
        userContext={patientData}
      />
    </div>
  );
}
