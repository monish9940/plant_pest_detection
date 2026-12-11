import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Send, Globe } from 'lucide-react';

const VoiceChat = ({ messages = [], onSend, isListening, onToggleListen, language = 'EN', onLanguageChange }) => {
  const [input, setInput] = useState('');
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSend(input);
      setInput('');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="glass-card flex flex-col h-[500px] rounded-2xl bg-gray-900/60 backdrop-blur-md border border-emerald-500/20 overflow-hidden"
    >
      <div className="p-4 bg-gray-800/50 border-b border-gray-700/50 flex justify-between items-center">
        <h3 className="text-white font-bold flex items-center gap-2">
          Quantum Assistant
        </h3>
        <button 
          onClick={() => onLanguageChange(language === 'EN' ? 'TA' : 'EN')}
          className="flex items-center gap-1 text-xs px-2 py-1 bg-gray-700/50 hover:bg-gray-600/50 rounded-lg text-emerald-400 transition-colors border border-gray-600"
        >
          <Globe className="w-3 h-3" />
          {language}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-[80%] p-3 rounded-2xl ${
                  msg.isUser 
                    ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-br-none shadow-lg shadow-emerald-500/20' 
                    : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-bl-none'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            </motion.div>
          ))}
          {isListening && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex justify-start"
            >
              <div className="bg-gray-800 p-4 rounded-2xl rounded-bl-none border border-gray-700 flex gap-2 items-center">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endOfMessagesRef} />
      </div>

      <div className="p-4 bg-gray-900/50 border-t border-gray-800">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <button
            type="button"
            onClick={onToggleListen}
            className={`p-3 rounded-full flex-shrink-0 transition-all duration-300 ${
              isListening 
                ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)] scale-110' 
                : 'bg-gray-800 text-emerald-400 hover:bg-gray-700 border border-gray-700'
            }`}
          >
            <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />
          </button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about crop health..."
              className="w-full bg-gray-800/80 text-white text-sm rounded-full py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 border border-gray-700"
            />
            <button 
              type="submit"
              disabled={!input.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-emerald-400 disabled:text-gray-600 hover:text-emerald-300 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default VoiceChat;
