import { useAuthStore } from '../store/authStore';
import { LogIn, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function Auth() {
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[family-name:--color-m3-surface] dark:bg-[family-name:--color-m3-dark-surface] p-6 overflow-hidden relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full -ml-48 -mt-48 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full -mr-48 -mb-48 blur-3xl animate-pulse delay-700"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0, 0, 1] }}
        className="w-full max-w-sm space-y-12 relative z-10"
      >
        <div className="text-center space-y-6">
          <motion.div 
            initial={{ scale: 0.8, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-24 h-24 bg-indigo-600 dark:bg-indigo-500 rounded-[32px] mx-auto flex items-center justify-center shadow-2xl shadow-indigo-500/40"
          >
            <Sparkles className="w-12 h-12 text-white" />
          </motion.div>
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter text-zinc-900 dark:text-zinc-100 leading-none">Daily Assist</h1>
            <p className="text-xl font-bold text-zinc-500 dark:text-zinc-400 tracking-tight">Your personal life OS</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="space-y-4"
        >
          <button
            onClick={loginWithGoogle}
            className="w-full flex items-center justify-center space-x-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[24px] py-5 px-6 font-black text-lg transition-all shadow-xl shadow-indigo-500/20 active:scale-95 group"
          >
            <LogIn className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            <span>Continue with Google</span>
          </button>
          
          <p className="text-center text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
            Securely powered by Firebase
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
