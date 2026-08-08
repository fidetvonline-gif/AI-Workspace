import React, { useState } from 'react';
import { Settings, User, ShieldCheck, Cpu, Key, Database, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface SettingsViewProps {
  user: UserProfile;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ user }) => {
  const [userName, setUserName] = useState(user.name);
  const [userEmail, setUserEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-800/80 pb-5">
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-indigo-400" />
          <span>Workspace Settings & Preferences</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Manage user profile, global model defaults, and platform security configurations.
        </p>
      </div>

      {/* User Profile Form */}
      <div className="bento-card p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-zinc-800/80">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={user.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 shadow-md shadow-indigo-950/50"
          />
          <div>
            <h2 className="text-lg font-bold text-zinc-100">{user.name}</h2>
            <p className="text-xs text-indigo-400 font-medium">{user.role}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-300 font-semibold mb-1">Display Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-zinc-300 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-zinc-500 text-[11px]">User permissions: Full Administrator</span>
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium rounded-xl shadow-md border border-indigo-500/30 transition-all"
            >
              {saved ? 'Settings Saved!' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Platform Architecture & Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bento-card p-5 shadow-lg space-y-3">
          <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            <span>AI Orchestration Engine</span>
          </div>
          <div className="space-y-2 text-xs text-zinc-300">
            <div className="flex justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-400">Primary SDK:</span>
              <span className="font-mono text-zinc-100">@google/genai v2.4.0</span>
            </div>
            <div className="flex justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-400">Default Model:</span>
              <span className="font-mono text-indigo-300">gemini-3.6-flash</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-zinc-400">Paid Reasoning Model:</span>
              <span className="font-mono text-amber-300">gemini-3.1-pro-preview</span>
            </div>
          </div>
        </div>

        <div className="bento-card p-5 shadow-lg space-y-3">
          <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Security & Compliance</span>
          </div>
          <div className="space-y-2 text-xs text-zinc-300">
            <div className="flex justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-400">Key Handling:</span>
              <span className="text-emerald-400 font-medium">Server Proxy Only</span>
            </div>
            <div className="flex justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-400">Browser Exposure:</span>
              <span className="text-zinc-100">0 Raw Keys Exposed</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-zinc-400">RAG Storage:</span>
              <span className="text-zinc-100">In-Memory / Encrypted Index</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
