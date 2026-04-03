import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Bot, User, Sparkles, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { voiceAPI, aiAPI } from '../utils/api';

export default function VoiceAssistant({ isOpen, onClose, userContext, role = 'citizen' }) {
  const [isRecording, setIsRecording] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mute, setMute] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  // Initial Greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const greeting = role === 'supervisor' 
        ? "Namaste Supervisor! Main aapki team analytics aur PHC data me madad kar sakta hoon. Poochiye kuch bhi."
        : role === 'asha'
        ? "Namaste! Main aapke patients aur tasks ki jankari de sakta hoon. Poochiye!"
        : "Namaste! Main aapka health assistant hoon. Aap mujhse apni report ya vaccination ke baare me pooch sakte hain.";
      
      setMessages([{ id: 'init', role: 'ai', text: greeting }]);
      if (!mute) speak(greeting);
    }
  }, [isOpen]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        handleVoiceQuery(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      if (isSpeaking) window.speechSynthesis.cancel();
    } catch (err) {
      console.error('Mic Access Denied:', err);
      alert('Microphone access is required for Voice Assistant');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleVoiceQuery = async (audioBlob) => {
    try {
      setLoading(true);
      // 1. Transcribe
      const { transcript } = await voiceAPI.transcribeOnly(audioBlob);
      if (!transcript) throw new Error('Could not understand');

      const userMsg = { id: Date.now(), role: 'user', text: transcript };
      setMessages(prev => [...prev, userMsg]);

      // 2. AI Chat with Context
      const result = await aiAPI.chat(transcript, userContext);
      const aiMsg = { id: Date.now() + 1, role: 'ai', text: result.response };
      setMessages(prev => [...prev, aiMsg]);

      // 3. TTS
      if (!mute) speak(result.response);

    } catch (err) {
      console.error('Voice Assistant Error:', err);
      setMessages(prev => [...prev, { id: Date.now(), role: 'ai', text: "Maaf kijiye, main samajh nahi paya. Dobara koshish karein." }]);
    } finally {
      setLoading(false);
    }
  };

  const speak = (text) => {
    if (mute) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Auto-detect Hindi vs English (Simple heuristic)
    const hasHindi = /[\u0900-\u097F]/.test(text);
    const voices = window.speechSynthesis.getVoices();
    
    if (hasHindi) {
      const hiVoice = voices.find(v => v.lang.includes('hi')) || voices.find(v => v.lang.includes('IN'));
      if (hiVoice) utterance.voice = hiVoice;
      utterance.lang = 'hi-IN';
    } else {
      utterance.lang = 'en-IN';
    }
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed inset-x-0 bottom-0 z-[60] bg-white rounded-t-[40px] shadow-2xl overflow-hidden border-t border-gray-100 flex flex-col"
          style={{ height: '75vh' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-indigo-600 px-6 py-5 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-base leading-none">Voice Assistant</h2>
                <span className="text-white/60 text-[10px] uppercase font-bold tracking-widest">{role} Mode active</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { setMute(!mute); if(!mute) window.speechSynthesis.cancel(); }}
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center text-white"
              >
                {mute ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button onClick={onClose} className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-gray-50/50">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${msg.role === 'ai' ? 'bg-indigo-100 text-indigo-600' : 'bg-primary-100 text-primary-600'}`}>
                    {msg.role === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                  </div>
                  <div className={`px-4 py-3 rounded-2xl text-sm shadow-sm ${
                    msg.role === 'ai' 
                      ? 'bg-white text-gray-800 rounded-tl-sm border border-gray-100' 
                      : 'bg-primary-600 text-white rounded-tr-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </motion.div>
            ))}
            {loading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />
                </div>
                <div className="bg-white px-4 py-2.5 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Recording Footer */}
          <div className="px-6 pt-2 pb-10 flex flex-col items-center bg-white border-t border-gray-50">
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mb-4">
              {isRecording ? 'Listening now...' : 'Tap Mic to Speak'}
            </p>
            
            <div className="relative">
              {isRecording && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.5, opacity: 1 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-red-100 rounded-full -z-10"
                />
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-colors ${
                  isRecording ? 'bg-red-500 shadow-red-200' : 'bg-primary-600 shadow-primary-200'
                }`}
              >
                {isRecording ? (
                  <MicOff className="w-8 h-8 text-white" />
                ) : (
                  <Mic className="w-8 h-8 text-white" />
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
