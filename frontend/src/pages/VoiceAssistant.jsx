import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, Volume2, VolumeX, Globe, MessageSquare, Clock, Languages, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const VoiceAssistant = () => {
  const { user, language } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your LeafLens AI Assistant. How can I help you with your crops today?", sender: 'assistant', timestamp: new Date() }
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const [sessionHistory, setSessionHistory] = useState([
    { id: 1, title: 'Tomato Blight Query', date: '2 hours ago' },
    { id: 2, title: 'Fertilizer Recommendation', date: 'Yesterday' }
  ]);
  
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  const voiceCommands = [
    "What's the weather like?",
    "Identify crop disease",
    "Recommend fertilizer",
    "Show recent scans"
  ];

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        setInputText(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = language === 'en' ? 'en-US' : 'ta-IN';
    }
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setInputText('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const speak = async (text) => {
    if (!autoRead) return;
    
    try {
      setIsSpeaking(true);
      const res = await api.post('/api/voice/tts', { text, language });
      if (res.data?.audioUrl) {
        const audio = new Audio(res.data.audioUrl);
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        audio.play().catch(e => {
          console.error("Murf Audio playback error:", e);
          setIsSpeaking(false);
        });
      } else {
        setIsSpeaking(false);
      }
    } catch (err) {
      console.error("Murf TTS API failed, fallback to Google TTS:", err);
      setIsSpeaking(false);
      const cleanText = text.replace(/[\u{1F600}-\u{1F6FF}]/gu, '').substring(0, 200);
      const langCode = language === 'en' ? 'en' : 'ta';
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${langCode}&client=tw-ob&q=${encodeURIComponent(cleanText)}`;
      const audio = new Audio(url);
      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);
      audio.play().catch(() => setIsSpeaking(false));
    }
  };

  const handleSendMessage = async (text = inputText) => {
    if (!text.trim()) return;

    const newUserMsg = { id: Date.now(), text, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, newUserMsg]);
    setInputText('');
    
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    // Add loading state message
    const loadingId = Date.now() + 1;
    setMessages(prev => [...prev, { id: loadingId, text: '...', sender: 'assistant', timestamp: new Date(), isLoading: true }]);

    try {
      const response = await api.post('/api/voice/chat', { message: text, language });
      const replyText = response.data?.data?.response || "I'm sorry, I couldn't process that request at the moment.";
      
      setMessages(prev => prev.filter(msg => msg.id !== loadingId).concat({
        id: Date.now() + 2,
        text: replyText,
        sender: 'assistant',
        timestamp: new Date()
      }));
      
      speak(replyText);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorText = "Sorry, there was an error connecting to the server.";
      setMessages(prev => prev.filter(msg => msg.id !== loadingId).concat({
        id: Date.now() + 2,
        text: errorText,
        sender: 'assistant',
        timestamp: new Date(),
        isError: true
      }));
      speak(errorText);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex p-6 gap-6 pt-24">
      {/* Sidebar - Session History */}
      <div className="w-80 hidden lg:flex flex-col gap-4">
        <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700">
            <Clock className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">Session History</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-3">
            {sessionHistory.map(session => (
              <motion.div 
                whileHover={{ scale: 1.02 }}
                key={session.id} 
                className="p-3 rounded-xl bg-gray-700/30 hover:bg-gray-700/50 cursor-pointer transition-colors border border-gray-700/30"
              >
                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 mt-1 text-cyan-400" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-200">{session.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{session.date}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col gap-4 max-w-5xl mx-auto h-[calc(100vh-8rem)]">
        {/* Header Controls */}
        <div className="glass-card p-4 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-400" />
              </div>
              {isSpeaking && (
                <span className="absolute top-0 right-0 w-3 h-3 bg-cyan-400 rounded-full animate-ping"></span>
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Gemini Voice Assistant</h1>
              <p className="text-xs text-gray-400">Powered by AI</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setAutoRead(!autoRead)}
              className={`p-2 rounded-lg transition-colors ${autoRead ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}
              title={autoRead ? 'Auto-read enabled' : 'Auto-read disabled'}
            >
              {autoRead ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="glass-card p-6 rounded-2xl bg-gray-800/50 border border-gray-700/50 flex-1 overflow-y-auto space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[75%] rounded-2xl px-5 py-3 shadow-lg ${
                    msg.sender === 'user' 
                      ? 'bg-emerald-600/90 text-white rounded-br-sm' 
                      : msg.isLoading
                        ? 'bg-gray-700/50 text-gray-300 rounded-bl-sm flex items-center gap-2'
                        : msg.isError
                          ? 'bg-red-900/50 text-red-200 border border-red-800/50 rounded-bl-sm'
                          : 'bg-gray-700 text-gray-100 rounded-bl-sm border border-gray-600'
                  }`}
                >
                  {msg.isLoading ? (
                    <div className="flex gap-1.5 py-1">
                      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  )}
                  {!msg.isLoading && (
                    <p className={`text-[10px] mt-2 opacity-60 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="glass-card p-4 rounded-2xl bg-gray-800/50 border border-gray-700/50 shrink-0 space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {voiceCommands.map((cmd, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(cmd)}
                className="whitespace-nowrap px-4 py-1.5 rounded-full bg-gray-700/50 border border-gray-600 text-sm text-gray-300 hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/50 transition-all"
              >
                {cmd}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-3">
            <div className="relative flex-1">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={isListening ? "Listening..." : "Type your message or use voice input..."}
                className={`w-full bg-gray-900 border ${isListening ? 'border-emerald-500/50 ring-1 ring-emerald-500/50' : 'border-gray-700'} rounded-xl px-4 py-3 text-gray-100 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 resize-none transition-all placeholder:text-gray-500`}
                rows={1}
                style={{ minHeight: '52px', maxHeight: '120px' }}
              />
            </div>
            
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleListening}
              className={`p-3.5 rounded-xl flex items-center justify-center transition-all ${
                isListening 
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50 relative' 
                  : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white border border-transparent'
              }`}
            >
              {isListening && (
                <span className="absolute inset-0 rounded-xl bg-red-500/30 animate-ping"></span>
              )}
              {isListening ? <MicOff className="w-6 h-6 relative z-10" /> : <Mic className="w-6 h-6" />}
            </motion.button>
            
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim()}
              className="p-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-6 h-6 ml-1" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
