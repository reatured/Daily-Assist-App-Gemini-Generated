import { useState } from 'react';
import { useDataStore, getPTDateString } from '../store/dataStore';
import { Plus, ChevronLeft, ChevronRight, Clock, Sparkles } from 'lucide-react';
import { format, parseISO, addDays, subDays } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

const CATEGORIES = [
  { emoji: '⚙️', name: 'Setup' },
  { emoji: '📈', name: 'Stock' },
  { emoji: '🔍', name: 'Jobs' },
  { emoji: '🎬', name: 'XHS' },
  { emoji: '💼', name: 'Work' },
  { emoji: '🏠', name: 'Life' },
];

export default function Log() {
  const { dailyLogs, currentDateStr, setCurrentDateStr, addLogEntry } = useDataStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newText, setNewText] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].emoji);

  const handlePrevDay = () => setCurrentDateStr(format(subDays(parseISO(currentDateStr), 1), 'yyyy-MM-dd'));
  const handleNextDay = () => setCurrentDateStr(format(addDays(parseISO(currentDateStr), 1), 'yyyy-MM-dd'));

  const handleAdd = async () => {
    if (!newText.trim()) return;
    await addLogEntry({ category, text: newText });
    setNewText('');
    setIsAdding(false);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto min-h-full flex flex-col pb-32">
      <header className="flex items-center justify-between pt-8 pb-12 sticky top-0 bg-[family-name:--color-m3-surface]/80 dark:bg-[family-name:--color-m3-dark-surface]/80 backdrop-blur-xl z-30">
        <button onClick={handlePrevDay} className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all active:scale-90">
          <ChevronLeft className="w-6 h-6 dark:text-zinc-300" />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-1">Timeline</p>
          <h1 className="text-3xl font-black dark:text-white tracking-tighter">
            {format(parseISO(currentDateStr), 'MMMM d')}
          </h1>
        </div>
        <button 
          onClick={handleNextDay} 
          className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all active:scale-90 disabled:opacity-30" 
          disabled={currentDateStr === getPTDateString()}
        >
          <ChevronRight className="w-6 h-6 dark:text-zinc-300" />
        </button>
      </header>

      <div className="flex-1 space-y-10 relative">
        {/* Timeline line */}
        <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500/20 via-indigo-500/10 to-transparent dark:from-indigo-500/10 dark:via-indigo-500/5 dark:to-transparent -z-10 rounded-full"></div>

        {dailyLogs.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-32 text-zinc-400"
          >
            <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-inner">
              <Clock className="w-12 h-12 opacity-20" />
            </div>
            <p className="font-black text-xl tracking-tight opacity-50 uppercase tracking-widest">Quiet day so far</p>
          </motion.div>
        ) : (
          <div className="space-y-12">
            {dailyLogs.map((log, index) => (
              <motion.div 
                key={log.id} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-8 items-start group"
              >
                <div className="w-16 h-16 rounded-[24px] bg-white dark:bg-zinc-800 shadow-xl shadow-black/5 border border-zinc-100 dark:border-zinc-700 flex items-center justify-center text-3xl shrink-0 z-10 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                  {log.category}
                </div>
                <div className="m3-card-filled flex-1 py-6 relative group-hover:bg-white dark:group-hover:bg-zinc-800 group-hover:shadow-2xl group-hover:shadow-black/5 transition-all duration-500">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full">
                      {format(parseISO(log.timestamp), 'h:mm a')}
                    </span>
                  </div>
                  <p className="text-zinc-900 dark:text-zinc-100 font-bold text-lg leading-snug tracking-tight">{log.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-md flex items-end sm:items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ y: 100, scale: 0.9 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 100, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-xl rounded-[48px] p-10 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              
              <div className="flex items-center gap-4 mb-10">
                <div className="bg-indigo-100 dark:bg-indigo-900/50 p-3 rounded-2xl">
                  <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-3xl font-black dark:text-white tracking-tighter leading-none">New Entry</h3>
              </div>

              <div className="flex gap-4 mb-10 overflow-x-auto pb-4 scrollbar-hide">
                {CATEGORIES.map(c => (
                  <button
                    key={c.name}
                    onClick={() => setCategory(c.emoji)}
                    className={`px-6 py-3 rounded-[20px] whitespace-nowrap text-sm font-black transition-all duration-500 ${
                      category === c.emoji 
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/40 scale-105' 
                        : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {c.emoji} {c.name}
                  </button>
                ))}
              </div>

              <textarea
                value={newText}
                onChange={e => setNewText(e.target.value)}
                placeholder="What's happening?"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border-2 border-transparent focus:border-indigo-500/20 rounded-[32px] p-8 min-h-[200px] mb-10 dark:text-white outline-none transition-all text-xl font-bold tracking-tight resize-none"
                autoFocus
              />

              <div className="flex gap-4">
                <button 
                  onClick={() => setIsAdding(false)} 
                  className="flex-1 py-5 font-black text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-[24px] transition-all uppercase tracking-widest text-xs"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAdd} 
                  className="flex-1 py-5 bg-indigo-600 text-white rounded-[24px] font-black shadow-2xl shadow-indigo-500/40 active:scale-95 transition-all uppercase tracking-widest text-xs"
                >
                  Save Entry
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsAdding(true)}
        className="fixed bottom-28 right-8 w-20 h-20 bg-indigo-600 dark:bg-indigo-500 text-white rounded-[32px] shadow-2xl shadow-indigo-500/40 flex items-center justify-center z-40"
      >
        <Plus className="w-10 h-10" />
      </motion.button>
    </div>
  );
}
