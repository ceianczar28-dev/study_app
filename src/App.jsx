import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Dashboard } from './components/Dashboard';
import { Cards } from './components/Cards';
import { Quizzes } from './components/Quizzes';
import { Timer } from './components/Timer';
import { Menu, Home, Layout, Timer as TimerIcon, Grid } from 'lucide-react';
import { useState, useEffect } from 'react';

function Navigation() {
  const location = useLocation();
  const tabs = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Cards', href: '/cards', icon: Grid },
    { name: 'Timer', href: '/timer', icon: TimerIcon },
    { name: 'Quiz', href: '/quiz', icon: Layout },
  ];

  return (
    <nav className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-3 mb-safe">
      <div className="flex justify-around items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.href;
          return (
            <a
              key={tab.name}
              href={tab.href}
              className={`rounded-full p-3 transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon size={22} />
            </a>
          );
        })}
      </div>
    </nav>
  );
}

function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/service-worker.js')
        .then(() => setReady(true))
        .catch(() => setReady(true));
    } else {
      setReady(true);
    }
  }, []);

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <h1 className="text-2xl font-bold text-gray-900">📚 StudyFocus</h1>
        <p className="text-sm text-gray-500 mt-1">Your study companion</p>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cards" element={<Cards />} />
          <Route path="/timer" element={<Timer />} />
          <Route path="/quiz" element={<Quizzes />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Navigation />
    </div>
  );
}

export default App;