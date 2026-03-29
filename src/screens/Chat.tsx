import React, { useState, useRef, useEffect } from 'react';
import { useDataStore } from '../store/dataStore';
import { useAuthStore } from '../store/authStore';
import { Send, Bot, User, Loader2, Sparkles, ArrowRight, Command } from 'lucide-react';
import { chatWithGemini } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'model';
  text: string;
  isAction?: boolean;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hi! I can help you organize your daily log, tasks, projects, and health issues. Just tell me what\'s on your mind!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { addLogEntry, addTask, addProjectItem, addHealthIssue } = useDataStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleAction = async (call: any) => {
    const { name, args } = call;
    try {
      switch (name) {
        case 'addLogEntry':
          await addLogEntry(args);
          return `Added log entry: ${args.category} ${args.text}`;
        case 'addTask':
          await addTask(args);
          return `Added task: ${args.title} (${args.priority})`;
        case 'addProjectItem':
          await addProjectItem(args.projectId, { title: args.title, status: 'active', date: new Date().toISOString().split('T')[0] });
          return `Added project item to ${args.projectId}: ${args.title}`;
        case 'addHealthIssue':
          await addHealthIssue({
            name: args.name,
            startDate: new Date().toISOString().split('T')[0],
            status: 'active',
            dailyLog: [{ date: new Date().toISOString().split('T')[0], severity: args.severity, notes: 'Initial log via AI' }]
          });
          return `Logged health issue: ${args.name} (Severity: ${args.severity})`;
        default:
          return `Unknown action: ${name}`;
      }
    } catch (error) {
      console.error('Action failed', error);
      return `Failed to perform action ${name}`;
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatWithGemini(userMessage, messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      })));

      if (response.functionCalls) {
        for (const call of response.functionCalls) {
          const actionResult = await handleAction(call);
          setMessages(prev => [...prev, { role: 'model', text: actionResult, isAction: true }]);
        }
      }

      if (response.text) {
        setMessages(prev => [...prev, { role: 'model', text: response.text }]);
      }
    } catch (error) {
      console.error('Chat failed', error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[family-name:--color-m3-surface] dark:bg-[family-name:--color-m3-dark-surface]">
      <header className="p-8 pt-12 border-b border-zinc-100 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-indigo-600 dark:bg-indigo-500 rounded-[24px] flex items-center justify-center shadow-2xl shadow-indigo-500/30 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-150 transition-transform duration-700 rounded-full"></div>
            <Bot className="w-8 h-8 text-white relative z-10" />
          </div>
          <div>
            <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-1">Intelligence</p>
            <h1 className="text-2xl font-black dark:text-white tracking-tighter leading-none">AI Assistant</h1>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth pb-32">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", damping: 20, stiffness: 150 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] p-8 rounded-[40px] shadow-2xl transition-all relative overflow-hidden ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none shadow-indigo-500/20 font-bold tracking-tight'
                    : msg.isAction
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-100 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-200 rounded-tl-none italic text-sm font-black flex items-center gap-4 shadow-emerald-500/5'
                    : 'bg-white dark:bg-zinc-800 border-2 border-zinc-50 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-tl-none font-bold leading-relaxed tracking-tight shadow-black/5'
                }`}
              >
                {msg.isAction && <Sparkles className="w-5 h-5 shrink-0 text-emerald-500" />}
                {msg.text}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white dark:bg-zinc-800 border-2 border-zinc-50 dark:border-zinc-700 p-8 rounded-[40px] rounded-tl-none shadow-2xl shadow-black/5 flex items-center gap-4">
                <div className="flex gap-2">
                  <motion.span 
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                    className="w-2 h-2 bg-indigo-600 rounded-full"
                  ></motion.span>
                  <motion.span 
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                    className="w-2 h-2 bg-indigo-600 rounded-full"
                  ></motion.span>
                  <motion.span 
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                    className="w-2 h-2 bg-indigo-600 rounded-full"
                  ></motion.span>
                </div>
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">Processing</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-8 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-t border-zinc-100 dark:border-zinc-800 pb-safe sticky bottom-0 z-30">
        <div className="flex gap-4 items-center bg-zinc-50 dark:bg-zinc-950 p-3 rounded-[32px] border-2 border-transparent focus-within:border-indigo-500/20 focus-within:bg-white dark:focus-within:bg-zinc-900 transition-all duration-500 shadow-inner">
          <div className="w-12 h-12 rounded-[20px] bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
            <Command className="w-5 h-5 text-zinc-400" />
          </div>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="Ask me to organize your life..."
            className="flex-1 bg-transparent px-2 py-4 dark:text-white outline-none font-bold text-lg tracking-tight placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-indigo-600 dark:bg-indigo-500 text-white p-5 rounded-[24px] disabled:opacity-20 disabled:grayscale shadow-2xl shadow-indigo-500/30 active:scale-90 transition-all group"
          >
            <Send className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
