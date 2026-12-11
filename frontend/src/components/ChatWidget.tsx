import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { Send, MessageSquare, X, Bot, User, Sparkles, Trash2, Settings, Clock, Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTranslation } from 'react-i18next';
import { FarmService, type ChatContextPayload } from '../services/api';
import { getDiseaseName } from '../locales/diseases';
import { useVoice } from '../hooks/useVoice';

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => <h1 className="text-lg font-bold text-brand-800 mb-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-base font-bold text-brand-700 mb-1 mt-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-bold text-brand-600 mb-1">{children}</h3>,
  ul: ({ children }) => <ul className="list-disc pl-4 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-4 space-y-1">{children}</ol>,
  li: ({ children }) => <li className="mb-0.5">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-brand-900">{children}</strong>,
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="min-w-full divide-y divide-gray-200 text-xs border">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="px-2 py-1 bg-gray-50 text-left font-medium text-gray-500 uppercase tracking-wider border-b">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="px-2 py-1 whitespace-nowrap border-b">{children}</td>,
};

const ChatWidget = () => {
  const {
    chatHistory,
    addChatMessage,
    clearChat,
    persistChatHistory,
    setPersistChatHistory,
    scanResult,
    weather,
    isChatOpen,
    setIsChatOpen,
    pendingChatMessage,
    setPendingChatMessage,
  } = useStore();

  const [showSettings, setShowSettings] = useState(false);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const { i18n, t } = useTranslation();

  const currentLang = (['en', 'hi', 'bn'].includes(i18n.language) ? i18n.language : 'en') as 'en' | 'hi' | 'bn';

  const { isListening, isSupported: voiceSupported, startListening, stopListening } = useVoice({
    onTranscript: (text) => {
      setMessage((prev) => (prev ? `${prev} ${text}` : text));
    },
  });

  const handleClose = () => {
    setIsChatOpen(false);
  };

  const handleToggle = () => {
    setIsChatOpen(!isChatOpen);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isChatOpen, isTyping, streamingContent]);

  const handleSend = useCallback(
    async (e?: React.FormEvent, manualMsg?: string) => {
      if (e) e.preventDefault();
      const textToSend = manualMsg ?? message;
      if (!textToSend.trim()) return;

      const userMsg = { role: 'user' as const, content: textToSend };
      addChatMessage(userMsg);
      setMessage('');
      setIsTyping(true);

      let currentResponse = '';

      try {
        const contextPayload: ChatContextPayload = {};
        if (scanResult) {
          contextPayload.disease = scanResult.disease;
          contextPayload.raw_disease = scanResult.raw_disease;
        }

        await FarmService.chatStream(
          userMsg.content,
          chatHistory.slice(-6),
          (chunk) => {
            currentResponse += chunk;
            setIsTyping(true);
            setStreamingContent(currentResponse);
          },
          i18n.language,
          weather,
          contextPayload
        );

        addChatMessage({ role: 'assistant', content: currentResponse });
      } catch {
        addChatMessage({
          role: 'assistant',
          content: "Sorry, I'm having trouble connecting to the server. Please check your connection.",
        });
      } finally {
        setIsTyping(false);
        setStreamingContent('');
      }
    },
    [message, addChatMessage, scanResult, chatHistory, i18n.language, weather]
  );

  // Handle pending message if triggered from external CTA
  useEffect(() => {
    if (isChatOpen && pendingChatMessage) {
      const queued = pendingChatMessage;
      setPendingChatMessage(null);
      const timer = setTimeout(() => {
        void handleSend(undefined, queued);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isChatOpen, pendingChatMessage, setPendingChatMessage, handleSend]);

  const suggestions = [
    { label: t('chat.suggest_organic', 'Organic options?'), query: 'What are organic treatments for this?' },
    { label: t('chat.suggest_chemical', 'Chemical control?'), query: 'What are the best chemical fungicides?' },
    { label: t('chat.suggest_prevent', 'Prevent spread?'), query: 'How do I prevent this from spreading?' },
  ];

  return (
    <>
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-40 md:bottom-24 right-4 md:right-6 w-96 max-w-[92vw] h-[540px] md:h-[600px] max-h-[72vh] md:max-h-[80vh] glass-card flex flex-col shadow-2xl z-50 overflow-hidden border-2 border-white/50 rounded-2xl font-sans"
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
                        ? `${t('diagnosis.detected', 'Detected:')} ${getDiseaseName(scanResult.raw_disease || scanResult.disease, currentLang)}`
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
                    if (window.confirm('Clear chat history?')) clearChat();
                  }}
                  className="hover:bg-white/20 p-1.5 rounded-lg transition-colors"
                  title="Clear Chat"
                >
                  <Trash2 className="w-5 h-5 text-brand-100" />
                </button>
                <button onClick={handleClose} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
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
                      <span className="text-xs font-medium text-brand-800">
                        {t('settings.history_save', 'Save History Across Sessions')}
                      </span>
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
                    {t(
                      'chat.welcome_subtitle',
                      'I can help you with disease treatments, weather advice, and organic farming tips.'
                    )}
                  </p>
                  {scanResult && (
                    <div className="mx-8 bg-white p-3 rounded-lg border border-brand-200 shadow-sm text-sm text-brand-700">
                      {t('chat.tip_prefix', 'Top Tip: Ask about')}{' '}
                      <strong>{getDiseaseName(scanResult.raw_disease || scanResult.disease, currentLang)}</strong>{' '}
                      {t('chat.tip_suffix', 'treatments!')}
                    </div>
                  )}
                </div>
              )}

              {chatHistory.map((msg, idx) => (
                <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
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
                        <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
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
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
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
                      <span
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: '0.2s' }}
                      ></span>
                      <span
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: '0.4s' }}
                      ></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chips & Input */}
            <div className="bg-white border-t border-gray-100">
              {scanResult && (
                <div className="px-4 pt-3 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {suggestions.map((chip, i) => (
                    <button
                      key={i}
                      onClick={() => void handleSend(undefined, chip.query)}
                      className="whitespace-nowrap px-3 py-1.5 bg-brand-50 text-brand-700 text-xs font-medium rounded-full hover:bg-brand-100 transition-colors border border-brand-200"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={(e) => void handleSend(e)} className="p-4 pt-2">
                <div className="relative flex items-center gap-1.5">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={isListening ? t('chat.listening', 'Listening...') : t('chat.placeholder')}
                    className={`w-full bg-gray-100 text-gray-700 rounded-xl py-3 pl-4 ${
                      voiceSupported ? 'pr-20' : 'pr-12'
                    } focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all border border-transparent focus:bg-white text-sm`}
                  />
                  {voiceSupported && (
                    <button
                      type="button"
                      onClick={isListening ? stopListening : startListening}
                      className={`absolute right-11 p-2 rounded-lg transition-all ${
                        isListening
                          ? 'bg-red-500 text-white animate-pulse'
                          : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700'
                      }`}
                      title={t('chat.voice_prompt', 'Tap microphone to speak')}
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  )}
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
        onClick={handleToggle}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 w-14 h-14 md:w-16 md:h-16 bg-brand-600 text-white rounded-full shadow-xl hover:bg-brand-700 hover:shadow-2xl transition-all flex items-center justify-center z-50 ring-4 ring-white/50"
      >
        {isChatOpen ? <X className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
      </motion.button>
    </>
  );
};

export default ChatWidget;
