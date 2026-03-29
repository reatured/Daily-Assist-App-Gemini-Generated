import React, { useState } from 'react';
import { useDataStore } from '../store/dataStore';
import { Check, Plus, Circle, Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Tasks() {
  const { tasks, addTask, updateTask } = useDataStore();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [priority, setPriority] = useState('high');

  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const highPriority = pendingTasks.filter(t => t.priority === 'high');
  const backlog = pendingTasks.filter(t => t.priority === 'backlog');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await addTask({ title: newTaskTitle, priority, status: 'pending' });
    setNewTaskTitle('');
  };

  const toggleComplete = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';
    await updateTask(id, { status: newStatus, completedAt: newStatus === 'done' ? Date.now() : null });
  };

  return (
    <div className="p-6 max-w-2xl mx-auto min-h-full pb-40">
      <header className="pt-8 pb-12 sticky top-0 bg-[family-name:--color-m3-surface]/80 dark:bg-[family-name:--color-m3-dark-surface]/80 backdrop-blur-xl z-30">
        <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-1">Productivity</p>
        <h1 className="text-4xl font-black dark:text-white tracking-tighter leading-none">Tasks</h1>
      </header>

      <motion.form 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleAdd} 
        className="mb-16 space-y-6"
      >
        <div className="flex gap-4">
          <input
            type="text"
            value={newTaskTitle}
            onChange={e => setNewTaskTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 bg-white dark:bg-zinc-800 border-2 border-transparent focus:border-indigo-500/20 rounded-[24px] px-8 py-5 dark:text-white shadow-xl shadow-black/5 outline-none transition-all text-lg font-bold tracking-tight"
          />
          <button type="submit" className="bg-indigo-600 dark:bg-indigo-500 text-white p-5 rounded-[24px] shadow-2xl shadow-indigo-500/30 active:scale-90 transition-all">
            <Plus className="w-8 h-8" />
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide px-2">
          {[
            { id: 'high', label: 'Priority', emoji: '🔴' },
            { id: 'medium', label: 'Medium', emoji: '🟡' },
            { id: 'low', label: 'Low', emoji: '🟢' },
            { id: 'backlog', label: 'Backlog', emoji: '⚪️' }
          ].map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPriority(p.id)}
              className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-500 whitespace-nowrap ${
                priority === p.id 
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 scale-105 shadow-xl shadow-black/10' 
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {p.emoji} {p.label}
            </button>
          ))}
        </div>
      </motion.form>

      <div className="space-y-16">
        <section>
          <div className="flex items-center justify-between mb-8 px-2">
            <h2 className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.25em] flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Priority Queue
            </h2>
            <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full">
              {highPriority.length} Active
            </span>
          </div>
          
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {highPriority.map((task, index) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  className="m3-card-elevated flex items-start gap-6 group cursor-pointer relative overflow-hidden"
                  onClick={() => toggleComplete(task.id, task.status)}
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-red-500/50"></div>
                  <button 
                    className={`mt-1 w-8 h-8 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 ${
                      task.status === 'done' 
                        ? 'bg-indigo-600 border-indigo-600 rotate-12' 
                        : 'border-zinc-200 dark:border-zinc-700 group-hover:border-indigo-500 group-hover:-rotate-12'
                    }`}
                  >
                    {task.status === 'done' && <Check className="w-5 h-5 text-white" />}
                  </button>
                  <div className="flex-1">
                    <p className={`font-bold text-xl tracking-tight transition-all duration-500 ${
                      task.status === 'done' ? 'line-through text-zinc-400 opacity-50' : 'text-zinc-900 dark:text-zinc-100'
                    }`}>
                      {task.title}
                    </p>
                    {task.project && (
                      <div className="flex items-center gap-2 mt-2">
                        <div className="w-1 h-1 rounded-full bg-indigo-500"></div>
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                          {task.project}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {highPriority.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="m3-card-filled text-center py-12 border-2 border-dashed border-zinc-200 dark:border-zinc-800"
              >
                <Sparkles className="w-8 h-8 text-indigo-500 mx-auto mb-4 opacity-30" />
                <p className="text-zinc-400 text-sm font-black uppercase tracking-widest">All clear! ✨</p>
              </motion.div>
            )}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-8 px-2">
            <h2 className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.25em] flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-zinc-300"></span> Backlog
            </h2>
          </div>
          <div className="space-y-4">
            {backlog.map(task => (
              <motion.div 
                key={task.id} 
                whileHover={{ x: 4 }}
                className="m3-card-filled flex items-start gap-6 opacity-60 hover:opacity-100 transition-all duration-500 cursor-pointer"
                onClick={() => toggleComplete(task.id, task.status)}
              >
                <div className="mt-1 w-8 h-8 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                  <Circle className="w-4 h-4 opacity-20" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-lg text-zinc-900 dark:text-zinc-100 tracking-tight">{task.title}</p>
                </div>
              </motion.div>
            ))}
            {backlog.length === 0 && (
              <p className="text-zinc-400 text-xs font-black uppercase tracking-widest px-4 opacity-50">Backlog is empty</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
