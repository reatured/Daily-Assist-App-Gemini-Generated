import React, { useState } from 'react';
import { useDataStore } from '../store/dataStore';
import { HeartPulse, Plus, CheckCircle, Activity, Sparkles, TrendingUp, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

export default function Health() {
  const { healthIssues, addHealthIssue, updateHealthIssue } = useDataStore();
  const [newIssueName, setNewIssueName] = useState('');
  const [severity, setSeverity] = useState(5);

  const activeIssues = healthIssues.filter(h => h.status === 'active');
  const resolvedIssues = healthIssues.filter(h => h.status === 'resolved');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIssueName.trim()) return;
    await addHealthIssue({
      name: newIssueName,
      startDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'active',
      dailyLog: [{ date: format(new Date(), 'yyyy-MM-dd'), severity, notes: 'Initial log' }]
    });
    setNewIssueName('');
    setSeverity(5);
  };

  const markResolved = async (id: string) => {
    await updateHealthIssue(id, { status: 'resolved' });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto min-h-full pb-40">
      <header className="pt-8 pb-12 sticky top-0 bg-[family-name:--color-m3-surface]/80 dark:bg-[family-name:--color-m3-dark-surface]/80 backdrop-blur-xl z-30">
        <p className="text-[10px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-[0.3em] mb-1">Wellness</p>
        <h1 className="text-4xl font-black dark:text-white tracking-tighter leading-none">Health</h1>
      </header>

      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleAdd} 
        className="m3-card-elevated mb-16 p-10 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        
        <div className="flex items-center gap-4 mb-10 relative z-10">
          <div className="w-12 h-12 rounded-[20px] bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center">
            <HeartPulse className="w-6 h-6 text-rose-500" />
          </div>
          <h3 className="text-2xl font-black dark:text-white tracking-tighter leading-none">Track New Issue</h3>
        </div>

        <div className="space-y-10 relative z-10">
          <div>
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 block">Issue Name</label>
            <input
              type="text"
              value={newIssueName}
              onChange={e => setNewIssueName(e.target.value)}
              placeholder="e.g., Lower back pain"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border-2 border-transparent focus:border-rose-500/20 rounded-[24px] px-8 py-5 dark:text-white outline-none transition-all text-lg font-bold tracking-tight shadow-inner"
            />
          </div>
          <div>
            <div className="flex justify-between items-end mb-6">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Severity Level</label>
              <span className="text-3xl font-black text-rose-600 dark:text-rose-400 tracking-tighter leading-none">{severity}</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={severity}
              onChange={e => setSeverity(Number(e.target.value))}
              className="w-full h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full appearance-none cursor-pointer accent-rose-600"
            />
            <div className="flex justify-between mt-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
              <span>Mild</span>
              <span>Severe</span>
            </div>
          </div>
          <button type="submit" className="w-full py-6 bg-rose-600 dark:bg-rose-500 text-white rounded-[28px] font-black text-lg shadow-2xl shadow-rose-500/30 active:scale-95 transition-all flex items-center justify-center gap-3">
            <Plus className="w-7 h-7" /> Start Tracking
          </button>
        </div>
      </motion.form>

      <div className="space-y-16">
        <section>
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.3em] flex items-center gap-3">
              <Activity className="w-4 h-4 text-orange-500" /> Active Issues
            </h2>
            <span className="text-[10px] font-black text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30 px-3 py-1 rounded-full">
              {activeIssues.length} Current
            </span>
          </div>

          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {activeIssues.map((issue, idx) => (
                <motion.div 
                  key={issue.id} 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.05 }}
                  className="m3-card p-8 flex flex-col gap-10 group hover:bg-white dark:hover:bg-zinc-800 hover:shadow-2xl hover:shadow-black/5 transition-all duration-500 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                  
                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <h3 className="text-2xl font-black dark:text-white tracking-tighter leading-none mb-3">{issue.name}</h3>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-3 h-3 text-zinc-400" />
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Started {issue.startDate}</p>
                      </div>
                    </div>
                    <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center text-2xl font-black shadow-inner ${
                      (issue.dailyLog?.[issue.dailyLog.length - 1]?.severity || 0) > 7 ? 'bg-red-50 text-red-600 dark:bg-red-900/20' : 
                      (issue.dailyLog?.[issue.dailyLog.length - 1]?.severity || 0) > 4 ? 'bg-orange-50 text-orange-600 dark:bg-orange-900/20' : 
                      'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                    }`}>
                      {issue.dailyLog?.[issue.dailyLog.length - 1]?.severity || '-'}
                    </div>
                  </div>
                  
                  <div className="flex gap-4 relative z-10">
                    <button 
                      onClick={() => markResolved(issue.id)} 
                      className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                    >
                      Resolve
                    </button>
                    <button className="flex-1 py-4 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-[20px] font-black text-xs uppercase tracking-widest hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-all">
                      Log Update
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {activeIssues.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="m3-card-filled text-center py-20 rounded-[48px]"
              >
                <Sparkles className="w-10 h-10 text-emerald-500 mx-auto mb-6 opacity-20" />
                <p className="text-zinc-400 font-black uppercase tracking-[0.2em] text-xs">No active concerns. Stay vibrant! 🌿</p>
              </motion.div>
            )}
          </div>
        </section>

        {resolvedIssues.length > 0 && (
          <section>
            <h2 className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <CheckCircle className="w-4 h-4 text-emerald-500" /> History
            </h2>
            <div className="space-y-4">
              {resolvedIssues.map(issue => (
                <motion.div 
                  key={issue.id} 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="m3-card-filled p-6 flex justify-between items-center opacity-60 hover:opacity-100 transition-all rounded-[24px]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    <span className="text-zinc-900 dark:text-zinc-100 font-black tracking-tight">{issue.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{issue.startDate}</span>
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
