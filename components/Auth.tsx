
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useChatStore } from '../store';
import { UserStatus } from '../types';

const Auth: React.FC = () => {
  const [username, setUsername] = useState('');
  const [isGuest, setIsGuest] = useState(true);
  const setCurrentUser = useChatStore((state) => state.setCurrentUser);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setCurrentUser({
      id: Math.random().toString(36).substr(2, 9),
      username,
      avatar: `https://picsum.photos/seed/${username}/200`,
      status: UserStatus.ONLINE,
      isGuest,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="inline-block p-4 rounded-2xl bg-indigo-600 mb-4 shadow-lg shadow-indigo-500/20">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Welcome to Nexus</h1>
          <p className="text-slate-400 mt-2">Real-time collaboration made simple.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Display Name</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Alex"
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-white placeholder-slate-500"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setIsGuest(true)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${isGuest ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400'}`}
            >
              Guest
            </button>
            <button
              type="button"
              onClick={() => setIsGuest(false)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${!isGuest ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400'}`}
            >
              Account
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl font-semibold shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5"
          >
            Enter Nexus
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-slate-500">
          By joining, you agree to our terms of service and privacy policy.
        </p>
      </motion.div>
    </div>
  );
};

export default Auth;
