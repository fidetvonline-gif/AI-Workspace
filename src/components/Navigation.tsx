import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  FolderKanban,
  CheckSquare,
  FileText,
  Key,
  Settings,
  Plus,
  ChevronRight,
  ShieldCheck,
  Cpu,
  LogOut,
} from 'lucide-react';
import { UserProfile, Conversation } from '../types';

export type ActiveTab =
  | 'dashboard'
  | 'chat'
  | 'agents'
  | 'projects'
  | 'tasks'
  | 'files'
  | 'providers'
  | 'settings'
  | 'admin';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  user: UserProfile;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onSignOut?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  user,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onSignOut,
}) => {
  const navItems = [
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'agents', label: 'AI Agents', icon: Bot },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'files', label: 'Knowledge Base', icon: FileText },
    { id: 'providers', label: 'AI Providers', icon: Key },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (user.role === 'superadmin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: ShieldCheck });
  }

  const recentConversations = conversations.slice(0, 5);

  return (
    <aside className="w-64 bg-[#0c0c0e] border-r border-zinc-800/80 text-zinc-200 flex flex-col h-screen shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-950/60 ring-1 ring-white/20">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold text-zinc-100 text-sm tracking-tight leading-none">AI WORKSPACE</h1>
            <p className="text-[10px] text-indigo-400 font-medium mt-1 uppercase tracking-wider">Multi-Model Agent Hub</p>
          </div>
        </div>
      </div>

      {/* New Chat Action Button */}
      <div className="p-3">
        <button
          onClick={() => {
            onNewChat();
            setActiveTab('chat');
          }}
          className="w-full py-2.5 px-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-950/50 group border border-indigo-500/30"
        >
          <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
          <span>New AI Conversation</span>
        </button>
      </div>

      {/* Primary Navigation Menu */}
      <div className="px-3 py-2 space-y-1 flex-1 overflow-y-auto custom-scrollbar">
        <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-2 mb-1.5">
          Workspace Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'bg-zinc-800/90 text-indigo-300 font-semibold border border-zinc-700/80 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
            </button>
          );
        })}

        {/* Recent Chats Section */}
        {recentConversations.length > 0 && (
          <div className="pt-4">
            <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-2 mb-2 flex items-center justify-between">
              <span>Recent Chats</span>
              <span className="text-[9px] bg-zinc-800/80 px-1.5 py-0.5 rounded text-zinc-400">{conversations.length}</span>
            </div>
            <div className="space-y-0.5">
              {recentConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => {
                    onSelectConversation(conv.id);
                    setActiveTab('chat');
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs truncate transition-all flex items-center gap-2 ${
                    activeConversationId === conv.id && activeTab === 'chat'
                      ? 'bg-zinc-800 text-indigo-300 font-medium border border-zinc-700/50'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
                  <span className="truncate">{conv.title || 'Untitled Conversation'}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Provider Connectivity Status Badge */}
      <div className="p-3 bg-[#09090b] border-t border-zinc-800/80">
        <div
          onClick={() => setActiveTab('providers')}
          className="p-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 cursor-pointer transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
            <span className="text-[11px] text-zinc-300 font-medium">Multi-Model Engine</span>
          </div>
          <span className="text-[10px] text-indigo-400 hover:underline">Manage Keys</span>
        </div>

        {/* User Profile Footer */}
        <div className="mt-3 flex items-center gap-2.5 pt-2 border-t border-zinc-800/60">
          <img
            src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={user.name}
            className="w-7 h-7 rounded-full object-cover border border-zinc-700"
          />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-zinc-200 truncate">{user.name}</div>
            <div className="text-[10px] text-zinc-400 truncate flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>{user.role === 'superadmin' ? 'Super Admin' : 'Admin Workspace'}</span>
            </div>
          </div>
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="p-1.5 hover:bg-red-500/10 hover:text-red-400 text-zinc-500 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
