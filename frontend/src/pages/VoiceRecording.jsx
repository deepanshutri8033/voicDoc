import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, ArrowLeft, Languages, Pause, Play, Loader2 } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { voiceAPI } from '../utils/api';
import { saveOfflineAudio } from '../utils/offlineStorage';

export default function VoiceRecording() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang: globalLang } = useLanguage();
  const { user } = useAuth();
  const isCitizen = user?.role === 'citizen' || location.pathname.startsWith('/citizen');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [language, setLanguage] = useState(globalLang || 'hi');
  const [waveform, setWaveform] = useState(Array(30).fill(0.2));
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const streamRef = useRef(null);

  useEffect(() => {
    if (isRecording && !isPaused) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
        setWaveform(Array(30).fill(0).map(() => 0.2 + Math.random() * 0.8));
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRecording, isPaused]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4',
      });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setSeconds(0);
    } catch (err) {
      setError('Microphone access denied. Please allow microphone permission.');
      console.error('Mic error:', err);
    }
  };

  const togglePause = () => {
    if (!mediaRecorderRef.current) return;
    if (isPaused) {
      mediaRecorderRef.current.resume();
    } else {
      mediaRecorderRef.current.pause();
    }
    setIsPaused(!isPaused);
  };

  const handleStop = async () => {
    if (!mediaRecorderRef.current) return;

    setIsRecording(false);
    setIsProcessing(true);
    clearInterval(intervalRef.current);

    // Stop the recorder and wait for final data
    const recorder = mediaRecorderRef.current;
    
    await new Promise((resolve) => {
      recorder.onstop = resolve;
      recorder.stop();
    });

    // Stop microphone stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    // Create audio blob
    const mimeType = recorder.mimeType || 'audio/webm';
    const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
    const ext = mimeType.includes('webm') ? 'webm' : 'mp4';
    const audioFile = new File([audioBlob], `recording.${ext}`, { type: mimeType });

    try {
      // Handle Offline Case
      if (!navigator.onLine) {
        await saveOfflineAudio(audioBlob, { 
          language, 
          isCitizen,
          timestamp: new Date().toISOString()
        });
        
        alert('You are offline. Recording saved locally and will be processed when connection returns.');
        
        if (isCitizen) {
          navigate('/citizen/problem-form');
        } else {
          navigate('/visit-form');
        }
        return;
      }

      // Send to backend for full pipeline processing
      const result = await voiceAPI.process(audioFile, language);
      
      // Navigate to the correct form based on role
      if (isCitizen) {
        navigate('/citizen/problem-form', { state: { result } });
      } else {
        navigate('/visit-form', { state: { result } });
      }
    } catch (err) {
      console.error('Processing error:', err);
      let userMessage = err.message || 'Failed to process recording. Please try again.';
      
      if (userMessage.toLowerCase().includes('transcription failed') || userMessage.toLowerCase().includes('fetch')) {
        // Fallback to offline if fetch failed (might have just lost connection)
        await saveOfflineAudio(audioBlob, { language, isCitizen });
        userMessage = 'Connection lost. Recording saved locally and will sync later.';
        alert(userMessage);
        
        if (isCitizen) {
          navigate('/citizen/problem-form');
        } else {
          navigate('/visit-form');
        }
        return;
      }
      
      setError(userMessage);
      setIsProcessing(false);
    }
  };

  const languages = [
    { code: 'hi', label: 'Hindi' },
    { code: 'bho', label: 'Bhojpuri' },
    { code: 'awa', label: 'Awadhi' },
    { code: 'en', label: 'English' },
  ];

  if (isProcessing) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
          className="w-24 h-24 bg-primary-50 rounded-3xl flex items-center justify-center mb-6">
          <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
        </motion.div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          {isCitizen ? 'Analyzing Your Problem...' : 'Processing Recording...'}
        </h2>
        <p className="text-sm text-gray-500 text-center max-w-xs">
          {isCitizen
            ? 'AI is understanding your health problem. Please wait a moment.'
            : 'AI is transcribing your voice and extracting patient data. This may take a moment.'}
        </p>
        <div className="mt-8 flex gap-1">
          {[0, 1, 2].map(i => (
            <motion.div key={i} className="w-2.5 h-2.5 bg-primary-400 rounded-full"
              animate={{ y: [0, -8, 0] }} transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)} className="text-gray-600">
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="text-lg font-bold text-gray-900">
            {isCitizen ? 'Report Health Problem' : t('recordVisit')}
          </h1>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Language Selector */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 mb-2">
          <Languages className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{t('language')}</span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {languages.map((lang) => (
            <button key={lang.code} onClick={() => setLanguage(lang.code)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                language === lang.code ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>{lang.label}</button>
          ))}
        </div>
      </div>

      {/* Recording Area */}
      <div className="flex flex-col items-center justify-center py-12 px-5">
        <AnimatePresence>
          {isRecording && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-6">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                <span className="text-3xl font-mono font-bold text-gray-800">{formatTime(seconds)}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isRecording && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center gap-0.5 h-20 mb-8 w-full max-w-xs">
            {waveform.map((h, i) => (
              <motion.div key={i} animate={{ height: `${h * 100}%` }} transition={{ duration: 0.15 }}
                className="w-1.5 bg-primary-400 rounded-full" style={{ minHeight: 4 }} />
            ))}
          </motion.div>
        )}

        {!isRecording ? (
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative cursor-pointer"
            onClick={startRecording}>
            <div className="absolute inset-0 w-40 h-40 rounded-full bg-primary-100 animate-pulse-ring" />
            <div className="relative w-40 h-40 rounded-full bg-gradient-primary flex items-center justify-center shadow-xl shadow-primary-600/30">
              <Mic className="w-14 h-14 text-white" />
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center gap-6">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }} onClick={togglePause}
              className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
              {isPaused ? <Play className="w-6 h-6 text-gray-700" /> : <Pause className="w-6 h-6 text-gray-700" />}
            </motion.button>
            <motion.div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center animate-recording cursor-pointer shadow-xl">
              <Mic className="w-10 h-10 text-white" />
            </motion.div>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.9 }} onClick={handleStop}
              className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center border-2 border-red-200">
              <Square className="w-5 h-5 text-red-600 fill-red-600" />
            </motion.button>
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="font-semibold text-gray-800 text-base">
            {isRecording
              ? (isPaused ? t('paused') : t('listening'))
              : (isCitizen ? 'Tap to describe your problem' : t('tapToStart'))}
          </p>
          <p className="text-gray-400 text-xs mt-1">
            {isRecording
              ? t('tip1').replace('• ', '')
              : (isCitizen ? 'Speak about your symptoms in any language' : t('speakIn'))}
          </p>
        </div>

        {!isRecording && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="mt-8 w-full bg-primary-50 border border-primary-100 rounded-2xl p-4">
            <p className="text-xs font-bold text-primary-700 uppercase tracking-wide mb-2">{t('tipsTitle')}</p>
            <ul className="text-xs text-primary-600/80 space-y-1.5">
              <li>{t('tip1')}</li>
              <li>{t('tip2')}</li>
              <li>{t('tip3')}</li>
              <li>{t('tip4')}</li>
            </ul>
          </motion.div>
        )}
      </div>
    </div>
  );
}
