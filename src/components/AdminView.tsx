import React from 'react';
import { UserProfile, AIProvider, Agent, Project, TaskItem } from '../types';
import { Users, ShieldAlert, Activity, Database, Server, Key } from 'lucide-react';

interface AdminViewProps {
  user: UserProfile;
  providers: AIProvider[];
  agents: Agent[];
  projects: Project[];
  tasks: TaskItem[];
}

export const AdminView: React.FC<AdminViewProps> = ({
  user,
  providers,
  agents,
  projects,
  tasks,
}) => {
  if (user.role !== 'superadmin') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-400">
        <ShieldAlert className="w-16 h-16 text-rose-500/50 mb-4" />
        <h2 className="text-xl font-bold text-zinc-200">Access Denied</h2>
        <p className="mt-2 text-sm text-center max-w-md">
          You do not have the required permissions to view this area. This panel is restricted to super administrators.
        </p>
      </div>
    );
  }

  const activeProviders = providers.filter(p => p.hasKey).length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="border-b border-zinc-800/80 pb-5">
        <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
          <ShieldAlert className="w-7 h-7 text-rose-400" />
          <span>Super Admin Control Panel</span>
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          System-wide oversight, analytics, and security management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat Cards */}
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-sm font-medium">Total Agents</span>
            <Users className="w-4 h-4" />
          </div>
          <div className="text-3xl font-semibold text-zinc-100">{agents.length}</div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-sm font-medium">Active Projects</span>
            <Database className="w-4 h-4" />
          </div>
          <div className="text-3xl font-semibold text-zinc-100">{projects.length}</div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-sm font-medium">Completed Tasks</span>
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-3xl font-semibold text-zinc-100">{completedTasks} <span className="text-sm text-zinc-500">/ {tasks.length}</span></div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-sm font-medium">Providers Connected</span>
            <Key className="w-4 h-4" />
          </div>
          <div className="text-3xl font-semibold text-zinc-100">{activeProviders} <span className="text-sm text-zinc-500">/ {providers.length}</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Management Mock */}
        <div className="bg-zinc-900 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-md flex flex-col h-[400px]">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              <span>User Access Management</span>
            </h3>
          </div>
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="space-y-3">
              {/* Current User */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/50 border border-zinc-700/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-semibold text-zinc-300">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-zinc-200">{user.name}</div>
                    <div className="text-xs text-zinc-500">{user.email}</div>
                  </div>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold uppercase tracking-wider">
                  Superadmin
                </div>
              </div>
              {/* Mock Other User */}
              <div className="flex items-center justify-between p-3 rounded-xl hover:bg-zinc-800/30 transition-colors border border-transparent">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-900/50 flex items-center justify-center text-xs font-semibold text-indigo-300">
                    JD
                  </div>
                  <div>
                    <div className="text-sm font-medium text-zinc-300">Jane Doe</div>
                    <div className="text-xs text-zinc-500">jane.doe@example.com</div>
                  </div>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 text-[10px] font-bold uppercase tracking-wider">
                  User
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Logs Mock */}
        <div className="bg-zinc-900 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-md flex flex-col h-[400px]">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-100 flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <span>System Logs</span>
            </h3>
          </div>
          <div className="p-4 flex-1 overflow-y-auto font-mono text-[11px] text-zinc-400 space-y-2">
            <div className="flex gap-3">
              <span className="text-zinc-600">14:02:45</span>
              <span className="text-emerald-400">[INFO]</span>
              <span>System initialized successfully.</span>
            </div>
            <div className="flex gap-3">
              <span className="text-zinc-600">14:03:12</span>
              <span className="text-indigo-400">[AUTH]</span>
              <span>User 'fidelissibe@gmail.com' authenticated.</span>
            </div>
            <div className="flex gap-3">
              <span className="text-zinc-600">14:15:00</span>
              <span className="text-amber-400">[WARN]</span>
              <span>High CPU usage detected on node-1.</span>
            </div>
            <div className="flex gap-3">
              <span className="text-zinc-600">14:22:33</span>
              <span className="text-emerald-400">[INFO]</span>
              <span>Task 'Analyze Market Trends' completed by Agent 'Analyst'.</span>
            </div>
            <div className="flex gap-3">
              <span className="text-zinc-600">14:30:05</span>
              <span className="text-rose-400">[ERROR]</span>
              <span>Failed to fetch provider 'OpenRouter' models: Timeout.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
