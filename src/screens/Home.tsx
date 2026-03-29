import { useDataStore } from '../store/dataStore';
import { useAuthStore } from '../store/authStore';
import { LogOut, PlusCircle, CheckCircle, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Home() {
  const { user, logout } = useAuthStore();
  const { tasks, healthIssues } = useDataStore();
  const navigate = useNavigate();

  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const activeHealth = healthIssues.filter(h => h.status === 'active');

  const getActiveProject = () => {
    const hour = new Date().getHours();
    const minute = new Date().getMinutes();
    const time = hour + minute / 60;

    if (time >= 9 && time < 18) return 'Work';
    if (time >= 12.5 && time < 13) return 'Stock';
    if (time >= 19.5 && time < 21) return 'XHS';
    if (time >= 21 && time < 21.5) return 'Job Search';
    return 'None';
  };

  const activeProject = getActiveProject();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="p-6 space-y-10 max-w-2xl mx-auto pb-32"
    >
      <motion.header variants={item} className="flex justify-between items-end pt-8">
        <div>
          <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-4xl font-black tracking-tight dark:text-white leading-none">
            Hello, {user?.displayName?.split(' ')[0]}
          </h1>
        </div>
        <button onClick={logout} className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all active:scale-90">
          <LogOut className="w-5 h-5" />
        </button>
      </motion.header>

      <motion.button
        variants={item}
        onClick={() => navigate('/chat')}
        className="w-full bg-indigo-600 dark:bg-indigo-500 p-8 rounded-[40px] shadow-2xl shadow-indigo-500/30 flex items-center justify-between text-white group active:scale-[0.98] transition-all relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/20 transition-all duration-700"></div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-xl border border-white/20">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="text-left">
            <p className="text-2xl font-black tracking-tight">AI Assistant</p>
            <p className="text-indigo-100/80 font-medium">Auto-organize your day</p>
          </div>
        </div>
        <div className="bg-white/20 p-3 rounded-full backdrop-blur-xl group-hover:translate-x-1 transition-transform relative z-10">
          <ArrowRight className="w-6 h-6" />
        </div>
      </motion.button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.section variants={item} className="m3-card-filled flex flex-col justify-between min-h-[160px]">
          <h2 className="text-[10px] font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.25em] mb-4">Current Focus</h2>
          <div className="flex items-center space-x-5">
            <div className="w-2 h-16 bg-indigo-500 rounded-full"></div>
            <div>
              <p className="text-3xl font-black dark:text-white tracking-tighter leading-none mb-1">
                {activeProject !== 'None' ? activeProject : 'Free Time'}
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest">Active Window</p>
            </div>
          </div>
        </motion.section>

        {activeHealth.length > 0 ? (
          <motion.section variants={item} className="m3-card bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 flex flex-col justify-between min-h-[160px]">
            <h2 className="text-[10px] font-black text-orange-700/50 dark:text-orange-400/50 uppercase tracking-[0.25em] mb-4">Health Check</h2>
            <div className="space-y-3">
              {activeHealth.map(issue => (
                <div key={issue.id} className="flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                  <span className="dark:text-orange-200 font-black text-xl tracking-tight">{issue.name}</span>
                </div>
              ))}
            </div>
          </motion.section>
        ) : (
          <motion.section variants={item} className="m3-card-tonal flex flex-col justify-between min-h-[160px]">
            <h2 className="text-[10px] font-black opacity-50 uppercase tracking-[0.25em] mb-4">Health Status</h2>
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-6 h-6" />
              <span className="font-black text-xl tracking-tight">All systems clear</span>
            </div>
          </motion.section>
        )}
      </div>

      {pendingTasks.length > 0 && (
        <motion.section variants={item} className="space-y-6">
          <div className="flex justify-between items-end px-2">
            <h2 className="text-2xl font-black dark:text-white tracking-tight">Pending Tasks</h2>
            <button 
              onClick={() => navigate('/tasks')} 
              className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest hover:underline underline-offset-4"
            >
              View all
            </button>
          </div>
          <div className="space-y-4">
            {pendingTasks.slice(0, 3).map(task => (
              <motion.div 
                key={task.id} 
                whileHover={{ x: 4 }}
                className="m3-card-elevated flex items-center space-x-5 py-5 cursor-pointer group"
                onClick={() => navigate('/tasks')}
              >
                <div className="w-8 h-8 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 group-hover:border-indigo-500 transition-colors flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-700 group-hover:bg-indigo-500 transition-colors"></div>
                </div>
                <span className="font-bold text-lg text-zinc-800 dark:text-zinc-200 tracking-tight">{task.title}</span>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      <motion.button
        variants={item}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/log')}
        className="fixed bottom-28 right-8 w-20 h-20 bg-indigo-600 dark:bg-indigo-500 text-white rounded-[32px] shadow-2xl shadow-indigo-500/40 flex items-center justify-center z-40"
      >
        <PlusCircle className="w-10 h-10" />
      </motion.button>
    </motion.div>
  );
}
