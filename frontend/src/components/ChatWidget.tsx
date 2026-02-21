import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Send, MessageSquare, X, Bot, User, Sparkles, Trash2, Settings, Clock } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useTranslation } from 'react-i18next';
import { FarmService } from '../services/api';
import { getDiseaseName } from '../locales/diseases';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [message, setMessage] = useState('');
  const { 
    chatHistory, 
    addChatMessage, 
    clearChat, 
    persistChatHistory, 
    setPersistChatHistory,
    scanResult, 
    weather 
  } = useStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const { i18n, t } = useTranslation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isOpen, isTyping]);

  const handleSend = async (e?: React.FormEvent, manualMsg?: string) => {
    if (e) e.preventDefault();
    const textToSend = manualMsg || message;
    if (!textToSend.trim()) return;

    // 1. Add User Message
    const userMsg = { role: 'user' as const, content: textToSend };
    addChatMessage(userMsg);
    setMessage('');
    setIsTyping(true);

    // 2. Add Placeholder Assistant Message
    // We'll update the LAST message in the store. 
    // Note: useStore usually appends. We might need a way to update the last message.
    // Since `addChatMessage` appends, we can append an empty one and then assume we can't update it easily 
    // WITHOUT modifying useStore. 
    // BUT, we can use a local state for the "streaming" message and only add it to store when done?
    // OR, better: Add empty message, then replace chatHistory in store? No, `useStore` doesn't expose `setChatHistory`.
    // Let's check `useStore` again. It has `chatHistory` and `addChatMessage`.
    // I will add a local `streamedResponse` state and display it separately while typing, 
    // then add it to store when done.
    
    let currentResponse = "";

    try {
      const contextPayload: any = {};
      if (scanResult) {
         contextPayload.disease = scanResult.disease;
         contextPayload.raw_disease = scanResult.raw_disease;
      }
      
      await FarmService.chatStream(
        userMsg.content, 
        chatHistory.slice(-6), 
        (chunk) => {
           currentResponse += chunk;
           // Force re-render to show streaming text
           // We can't easily force re-render without state.
           // So I'll add a temporary message to the UI or use a state variable.
           setIsTyping(true); // Keep typing on
           // Use a "streaming content" state
           setStreamingContent(currentResponse);
        },
        i18n.language,
        weather,
        contextPayload
      );
      
      // Finished
      addChatMessage({ role: 'assistant', content: currentResponse });
    } catch (error) {
      addChatMessage({ role: 'assistant', content: "Sorry, I'm having trouble connecting to the server. Please check your connection." });
    } finally {
      setIsTyping(false);
      setStreamingContent("");
    }
  };

  const [streamingContent, setStreamingContent] = useState("");

  const suggestions = [
    { label: t('chat.suggest_organic', 'Organic options?'), query: "What are organic treatments for this?" },
    { label: t('chat.suggest_chemical', 'Chemical control?'), query: "What are the best chemical fungicides?" },
    { label: t('chat.suggest_prevent', 'Prevent spread?'), query: "How do I prevent this from spreading?" },
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-6 w-96 max-w-[90vw] h-[600px] max-h-[80vh] glass-card flex flex-col shadow-2xl z-50 overflow-hidden border-2 border-white/50 rounded-2xl font-sans"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-600 to-brand-700 p-4 text-white flex justify-between items-center shadow-md">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                   <Bot className="w-6 h-6" />
                </div>
                <div>
                   <h3 className="font-bold text-base">{t('chat.title')}</h3>
                   <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      <span className="text-xs text-brand-100">
                        {scanResult 
                          ? `${t('diagnosis.detected', 'Detected:')} ${getDiseaseName(scanResult.raw_disease || scanResult.disease, i18n.language as any)}` 
                          : 'Online'}
                      </span>
                   </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setShowSettings(!showSettings)}
                  className={`hover:bg-white/20 p-1.5 rounded-lg transition-colors ${showSettings ? 'bg-white/20' : ''}`}
                  title={t('nav.settings')}
                >
                  <Settings className="w-5 h-5 text-brand-100" />
                </button>
                <button 
                  onClick={() => {
                    if (window.confirm("Clear chat history?")) clearChat();
                  }}
                  className="hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                  title="Clear Chat"
                >
                  <Trash2 className="w-5 h-5 text-brand-100" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Settings Overlay */}
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-brand-50 border-b border-brand-100 overflow-hidden"
                >
                  <div className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-brand-600" />
                      <span className="text-xs font-medium text-brand-800">{t('settings.history_save', 'Save History Across Sessions')}</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={persistChatHistory}
                        onChange={(e) => setPersistChatHistory(e.target.checked)}
                      />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-600"></div>
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 scrollbar-thin scrollbar-thumb-gray-300">
              {chatHistory.length === 0 && (
                <div className="text-center mt-10 space-y-4">
                   <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                      <Sparkles className="w-10 h-10 text-brand-600" />
                   </div>
                   <h4 className="font-bold text-gray-800 text-lg">{t('chat.welcome_title', 'Hello Farmer!')}</h4>
                   <p className="text-sm text-gray-500 px-8 leading-relaxed">
                      {t('chat.welcome_subtitle', 'I can help you with disease treatments, weather advice, and organic farming tips.')}
                   </p>
                   {scanResult && (
                     <div className="mx-8 bg-white p-3 rounded-lg border border-brand-200 shadow-sm text-sm text-brand-700">
                        {t('chat.tip_prefix', 'Top Tip: Ask about')} <strong>{getDiseaseName(scanResult.raw_disease || scanResult.disease, i18n.language as any)}</strong> {t('chat.tip_suffix', 'treatments!')}
                     </div>
                   )}
                </div>
              )}
              
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0 border border-brand-200 shadow-sm mt-1">
                      <Bot className="w-5 h-5 text-brand-700" />
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user'
                        ? 'bg-brand-600 text-white rounded-tr-none'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none overflow-hidden'
                    }`}
                  >
                    {msg.role === 'user' ? (
                       msg.content
                    ) : (
                       <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0">
                          <ReactMarkdown 
                             remarkPlugins={[remarkGfm]}
                             rehypePlugins={[rehypeRaw]}
                             components={{
                               h1: ({node, ...props}) => <h1 className="text-lg font-bold text-brand-800 mb-2" {...props} />,
                               h2: ({node, ...props}) => <h2 className="text-base font-bold text-brand-700 mb-1 mt-2" {...props} />,
                               h3: ({node, ...props}) => <h3 className="text-sm font-bold text-brand-600 mb-1" {...props} />,
                               ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1" {...props} />,
                               ol: ({node, ...props}) => <ol className="list-decimal pl-4 space-y-1" {...props} />,
                               li: ({node, ...props}) => <li className="mb-0.5" {...props} />,
                               strong: ({node, ...props}) => <strong className="font-semibold text-brand-900" {...props} />,
                               table: ({node, ...props}) => <div className="overflow-x-auto my-2"><table className="min-w-full divide-y divide-gray-200 text-xs border" {...props} /></div>,
                               th: ({node, ...props}) => <th className="px-2 py-1 bg-gray-50 text-left font-medium text-gray-500 uppercase tracking-wider border-b" {...props} />,
                               td: ({node, ...props}) => <td className="px-2 py-1 whitespace-nowrap border-b" {...props} />,
                             }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                       </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 shadow-sm mt-1">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                  )}
                </div>
              ))}
              
              {/* Streaming Message */}
              {streamingContent && (
                <div className="flex gap-3 justify-start">
                   <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0 border border-brand-200 shadow-sm mt-1">
                      <Bot className="w-5 h-5 text-brand-700" />
                   </div>
                   <div className="max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm bg-white text-gray-800 border border-gray-100 rounded-tl-none overflow-hidden">
                       <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-headings:my-2 prose-ul:my-1 prose-li:my-0">
                          <ReactMarkdown 
                             remarkPlugins={[remarkGfm]}
                             rehypePlugins={[rehypeRaw]}
                             components={{
                               h1: ({node, ...props}) => <h1 className="text-lg font-bold text-brand-800 mb-2" {...props} />,
                               h2: ({node, ...props}) => <h2 className="text-base font-bold text-brand-700 mb-1 mt-2" {...props} />,
                               h3: ({node, ...props}) => <h3 className="text-sm font-bold text-brand-600 mb-1" {...props} />,
                               ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1" {...props} />,
                               ol: ({node, ...props}) => <ol className="list-decimal pl-4 space-y-1" {...props} />,
                               li: ({node, ...props}) => <li className="mb-0.5" {...props} />,
                               strong: ({node, ...props}) => <strong className="font-semibold text-brand-900" {...props} />,
                               table: ({node, ...props}) => <div className="overflow-x-auto my-2"><table className="min-w-full divide-y divide-gray-200 text-xs border" {...props} /></div>,
                               th: ({node, ...props}) => <th className="px-2 py-1 bg-gray-50 text-left font-medium text-gray-500 uppercase tracking-wider border-b" {...props} />,
                               td: ({node, ...props}) => <td className="px-2 py-1 whitespace-nowrap border-b" {...props} />,
                             }}
                          >
                            {streamingContent}
                          </ReactMarkdown>
                       </div>
                   </div>
                </div>
              )}
              
              {isTyping && !streamingContent && (
                 <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center border border-brand-200">
                       <Bot className="w-5 h-5 text-brand-700" />
                    </div>
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                       <div className="flex gap-1">
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                       </div>
                    </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chips & Input */}
            <div className="bg-white border-t border-gray-100">
               {/* Suggestion Chips */}
               {scanResult && (
                  <div className="px-4 pt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                     {suggestions.map((chip, i) => (
                        <button
                           key={i}
                           onClick={() => handleSend(undefined, chip.query)}
                           className="whitespace-nowrap px-3 py-1.5 bg-brand-50 text-brand-700 text-xs font-medium rounded-full hover:bg-brand-100 transition-colors border border-brand-200"
                        >
                           {chip.label}
                        </button>
                     ))}
                  </div>
               )}

              <form onSubmit={(e) => handleSend(e)} className="p-4 pt-2">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('chat.placeholder')}
                    className="w-full bg-gray-100 text-gray-700 rounded-xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all border border-transparent focus:bg-white text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!message.trim() || isTyping}
                    className="absolute right-2 p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-brand-600 text-white rounded-full shadow-xl hover:bg-brand-700 hover:shadow-2xl transition-all flex items-center justify-center z-50 ring-4 ring-white/50"
      >
        {isOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
      </motion.button>
    </>
  );
};

export default ChatWidget;