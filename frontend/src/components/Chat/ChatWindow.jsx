import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Clock, Loader2, CheckCheck } from 'lucide-react';
import socket from '../../utils/socket';
import { messageAPI } from '../../utils/api';

export default function ChatWindow({ currentUser, otherUser, roomId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    // 1. Fetch History
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const history = await messageAPI.getHistoryByRoom(roomId);
        setMessages(history);
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();

    // 2. Socket Listeners
    socket.emit('join_room', roomId);
    
    socket.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('display_typing', (data) => {
      if (data.isTyping) {
        setOtherUserTyping(true);
      } else {
        setOtherUserTyping(false);
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('display_typing');
    };
  }, [roomId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, otherUserTyping]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const messageData = {
      senderId: currentUser._id,
      receiverId: otherUser._id,
      text: input.trim(),
      senderRole: currentUser.role,
      roomId: roomId,
    };

    socket.emit('send_message', messageData);
    setInput('');
    socket.emit('typing', { roomId, isTyping: false });
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', { roomId, isTyping: true, userName: currentUser.name });
    }
    
    // Stop typing indicator after delay
    const lastTypingTime = new Date().getTime();
    setTimeout(() => {
      const currentTime = new Date().getTime();
      if (currentTime - lastTypingTime >= 2000 && isTyping) {
        setIsTyping(false);
        socket.emit('typing', { roomId, isTyping: false });
      }
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-gradient-primary px-6 py-4 flex items-center justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-sm">{otherUser.name}</h3>
            <p className="text-[10px] text-primary-100 font-medium">
              {otherUser.role.toUpperCase()} · RAMBAGH SECTOR
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-widest">Live</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              const isMe = msg.sender.toString() === currentUser._id.toString();
              return (
                <motion.div
                  key={msg._id || i}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`px-4 py-3 rounded-2xl text-sm shadow-sm ${
                      isMe 
                        ? 'bg-primary-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                    }`}>
                      {msg.text}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 px-1">
                      <span className="text-[9px] text-gray-400 font-bold">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isMe && <CheckCheck className="w-3 h-3 text-primary-600" />}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            <AnimatePresence>
              {otherUserTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-white px-4 py-2.5 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={scrollRef} />
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 bg-white border-t border-gray-50">
        <form onSubmit={handleSend} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={handleTyping}
            placeholder="Type a message..."
            className="flex-1 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary-500 transition-all outline-none"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            disabled={!input.trim()}
            className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white disabled:opacity-40 shadow-lg shadow-primary-500/20"
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </form>
      </div>
    </div>
  );
}
