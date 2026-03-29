import { Outlet, NavLink } from 'react-router-dom';
import { Home, List, CheckSquare, Folder, HeartPulse, MessageSquare } from 'lucide-react';

export default function Layout() {
  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/log', icon: List, label: 'Log' },
    { to: '/chat', icon: MessageSquare, label: 'AI' },
    { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { to: '/projects', icon: Folder, label: 'Projects' },
    { to: '/health', icon: HeartPulse, label: 'Health' },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100">
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/70 dark:bg-zinc-900/70 backdrop-blur-2xl border border-white/20 dark:border-zinc-800/50 rounded-[32px] shadow-2xl shadow-black/10 z-50">
        <div className="flex justify-around items-center h-20 px-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-all duration-500 ${
                  isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 dark:text-zinc-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`px-5 py-2 rounded-2xl transition-all duration-500 ${
                    isActive ? 'bg-indigo-100/50 dark:bg-indigo-900/30 scale-110' : 'bg-transparent scale-100'
                  }`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${
                    isActive ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
                  }`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
