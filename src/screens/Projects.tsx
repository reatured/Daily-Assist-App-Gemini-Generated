import React, { useState } from 'react';
import { useDataStore } from '../store/dataStore';
import { TrendingUp, Video, Briefcase, Search, Plus, Sparkles, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';

const PROJECTS = [
  { id: 'stock', name: 'Stock', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-100 dark:border-emerald-900/50', window: '12:30 - 1:00 PM PT' },
  { id: 'xhs', name: 'XHS', icon: Video, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/30', border: 'border-rose-100 dark:border-rose-900/50', window: '7:30 - 9:00 PM PT' },
  { id: 'work', name: 'Work', icon: Briefcase, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-100 dark:border-blue-900/50', window: '9:00 AM - 6:00 PM PT' },
  { id: 'jobSearch', name: 'Job Search', icon: Search, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-100 dark:border-purple-900/50', window: '9:00 - 9:30 PM PT' },
];

export default function Projects() {
  const { projects, addProjectItem } = useDataStore();
  const [activeProject, setActiveProject] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim() || !activeProject) return;
    await addProjectItem(activeProject, { title: newItemTitle, status: 'active', date: format(new Date(), 'yyyy-MM-dd') });
    setNewItemTitle('');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto min-h-full pb-40">
      <header className="pt-8 pb-12 sticky top-0 bg-[family-name:--color-m3-surface]/80 dark:bg-[family-name:--color-m3-dark-surface]/80 backdrop-blur-xl z-30">
        <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-1">Management</p>
        <h1 className="text-4xl font-black dark:text-white tracking-tighter leading-none">Projects</h1>
      </header>

      <div className="grid grid-cols-2 gap-6 mb-16">
        {PROJECTS.map((p, index) => {
          const isActive = activeProject === p.id;
          return (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setActiveProject(isActive ? null : p.id)}
              className={`p-8 rounded-[40px] border-2 text-left transition-all relative overflow-hidden group ${
                isActive 
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 shadow-2xl shadow-indigo-500/20 scale-105 z-10' 
                  : 'border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-200 dark:hover:border-zinc-700'
              }`}
            >
              <div className={`w-14 h-14 rounded-[24px] flex items-center justify-center mb-8 transition-transform group-hover:scale-110 group-hover:rotate-3 ${p.bg}`}>
                <p.icon className={`w-7 h-7 ${p.color}`} />
              </div>
              <h3 className="font-black text-xl text-zinc-900 dark:text-zinc-100 leading-none tracking-tight">{p.name}</h3>
              <p className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.15em] mt-3 leading-tight">{p.window}</p>
              
              {isActive && (
                <motion.div 
                  layoutId="active-indicator"
                  className="absolute top-6 right-6 w-3 h-3 rounded-full bg-indigo-600 animate-pulse shadow-lg shadow-indigo-600/50"
                ></motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeProject ? (
          <motion.div
            key={activeProject}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="m3-card-elevated p-10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            
            <div className="flex items-end justify-between mb-12 relative z-10">
              <div>
                <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.3em] mb-1">Tracking</p>
                <h2 className="text-3xl font-black dark:text-white tracking-tighter leading-none">
                  {PROJECTS.find(p => p.id === activeProject)?.name} Items
                </h2>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-full">
                {projects.filter(p => p.projectId === activeProject).length} Total
              </span>
            </div>
            
            <form onSubmit={handleAdd} className="flex gap-4 mb-12 relative z-10">
              <input
                type="text"
                value={newItemTitle}
                onChange={e => setNewItemTitle(e.target.value)}
                placeholder="Track something new..."
                className="flex-1 bg-zinc-50 dark:bg-zinc-950 border-2 border-transparent focus:border-indigo-500/20 rounded-[24px] px-8 py-5 dark:text-white outline-none transition-all text-lg font-bold tracking-tight shadow-inner"
              />
              <button type="submit" className="bg-indigo-600 dark:bg-indigo-500 text-white p-5 rounded-[24px] shadow-2xl shadow-indigo-500/30 active:scale-90 transition-all">
                <Plus className="w-8 h-8" />
              </button>
            </form>

            <div className="space-y-6 relative z-10">
              {projects.filter(p => p.projectId === activeProject).map((item, idx) => (
                <motion.div 
                  key={item.id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-8 bg-zinc-50 dark:bg-zinc-900/50 rounded-[32px] border border-zinc-100 dark:border-zinc-800 group hover:bg-white dark:hover:bg-zinc-800 hover:shadow-2xl hover:shadow-black/5 transition-all duration-500"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-black text-xl text-zinc-900 dark:text-zinc-100 tracking-tight leading-none">{item.title}</h4>
                    <span className="text-[10px] font-black uppercase tracking-widest bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-3 py-1 rounded-full">
                      {item.status}
                    </span>
                  </div>
                  {item.date && (
                    <div className="flex items-center gap-3 text-zinc-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                      <span className="text-xs font-black uppercase tracking-widest opacity-60">{item.date}</span>
                    </div>
                  )}
                </motion.div>
              ))}
              {projects.filter(p => p.projectId === activeProject).length === 0 && (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-[32px] flex items-center justify-center mx-auto mb-6 opacity-30">
                    <Plus className="w-10 h-10" />
                  </div>
                  <p className="text-zinc-400 font-black uppercase tracking-widest text-xs">No items tracked yet</p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 bg-zinc-50 dark:bg-zinc-900/50 rounded-[48px] border-2 border-dashed border-zinc-200 dark:border-zinc-800"
          >
            <Sparkles className="w-10 h-10 text-indigo-500 mx-auto mb-6 opacity-20" />
            <p className="text-zinc-400 font-black uppercase tracking-[0.2em] text-xs">Select a project to explore</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
