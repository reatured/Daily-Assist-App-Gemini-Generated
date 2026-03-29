import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useDataStore } from './store/dataStore';
import { ErrorBoundary } from './components/ErrorBoundary';

import Layout from './components/Layout';
import Auth from './screens/Auth';
import Home from './screens/Home';
import Log from './screens/Log';
import Chat from './screens/Chat';
import Tasks from './screens/Tasks';
import Projects from './screens/Projects';
import Health from './screens/Health';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthReady } = useAuthStore();
  
  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const { user, isAuthReady } = useAuthStore();
  const { subscribeToData } = useDataStore();

  useEffect(() => {
    if (isAuthReady && user) {
      const unsubscribe = subscribeToData(user.uid);
      return () => unsubscribe();
    }
  }, [isAuthReady, user, subscribeToData]);

  // Request notification permissions and schedule smart notifications
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const checkNotifications = () => {
      if ('Notification' in window && Notification.permission === 'granted') {
        const now = new Date();
        const hour = now.getHours();
        const minute = now.getMinutes();
        
        // 12:25 PM PT -> "Stock window opens in 5 min"
        if (hour === 12 && minute === 25) {
          new Notification('Daily Assist', { body: 'Stock window opens in 5 min 📈' });
        }
        // 7:25 PM PT -> "XHS window starts soon"
        if (hour === 19 && minute === 25) {
          new Notification('Daily Assist', { body: 'XHS window starts soon 🎬' });
        }
        // 9:00 PM PT -> "Job search window"
        if (hour === 21 && minute === 0) {
          new Notification('Daily Assist', { body: 'Job search window 🔍' });
        }
      }
    };

    const interval = setInterval(checkNotifications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={user ? <Navigate to="/" replace /> : <Auth />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Home />} />
            <Route path="log" element={<Log />} />
            <Route path="chat" element={<Chat />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="projects" element={<Projects />} />
            <Route path="health" element={<Health />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

