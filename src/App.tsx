/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  fetchAppState,
  setProviderKeyApi,
  disconnectProviderApi,
  createAgentApi,
  updateAgentApi,
  deleteAgentApi,
  createProjectApi,
  updateProjectApi,
  deleteProjectApi,
  uploadFileApi,
  deleteFileApi,
  createConversationApi,
  updateConversationApi,
  deleteConversationApi,
  sendMessageApi,
  createTaskApi,
  executeTaskApi,
  deleteTaskApi,
} from './services/api';
import {
  AppState,
  Conversation,
  ProviderId,
  Agent,
  Project,
  KnowledgeFile,
  TaskItem,
} from './types';

import { Navigation, ActiveTab } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { ChatView } from './components/ChatView';
import { AgentsView } from './components/AgentsView';
import { ProjectsView } from './components/ProjectsView';
import { TasksView } from './components/TasksView';
import { ProvidersView } from './components/ProvidersView';
import { FilesView } from './components/FilesView';
import { SettingsView } from './components/SettingsView';
import { AdminView } from './components/AdminView';
import { AuthView } from './components/AuthView';
import { supabase } from './lib/supabase';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [state, setState] = useState<AppState | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    // Check active sessions and sets the user
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        if (session) {
          loadState(session.user);
        } else {
          setLoading(false);
        }
      });

      // Listen for changes on auth state (logged in, signed out, etc.)
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (session) {
          loadState(session.user);
        } else {
          setState(null);
        }
      });

      return () => subscription.unsubscribe();
    } else {
      // If supabase is missing, just load local state normally (fallback for dev)
      loadState();
    }
  }, []);

  const loadState = async (user?: any) => {
    try {
      setLoading(true);
      const data = await fetchAppState();
      
      // Inject user info from Supabase if available
      if (user) {
        data.user = {
          id: user.id,
          name: user.email?.split('@')[0] || 'User',
          email: user.email,
          role: user.email === 'fidelissibe@gmail.com' ? 'superadmin' : 'user',
          avatar: undefined,
        };
      }

      setState(data);
      // Removed auto-selection so it lands on the new chat (dashboard view)
    } catch (err: any) {
      console.error('Error loading app state:', err);
      setError(err.message || 'Failed to connect to AI Workspace server.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-slate-100">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-300">Initializing AI Workspace Engine...</p>
        <p className="text-xs text-slate-500 mt-1">Loading agents, models, and workspace state</p>
      </div>
    );
  }

  if (supabase && !session) {
    return <AuthView onAuthSuccess={(s) => setSession(s)} />;
  }

  if (error || !state) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-slate-100 p-6 text-center">
        <div className="p-4 bg-rose-950/60 border border-rose-800 rounded-2xl max-w-md space-y-3">
          <h2 className="text-base font-bold text-rose-300">Connection Error</h2>
          <p className="text-xs text-slate-300">{error || 'Unable to connect to workspace server.'}</p>
          <button
            onClick={() => loadState(session?.user)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-md"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // Active conversation object
  const activeConversation =
    state.conversations.find((c) => c.id === activeConversationId) ||
    state.conversations[0] ||
    null;

  // Handlers
  const handleNewChat = () => {
    setActiveConversationId(null);
    setActiveTab('chat');
  };

  const handleStartChatFromDashboard = async (
    prompt: string,
    agentId: string,
    modelId: string,
    attachedFileIds: string[] = []
  ) => {
    try {
      const newConv = await createConversationApi({
        title: prompt.length > 35 ? prompt.substring(0, 35) + '...' : prompt,
        agentId,
        modelId,
      });

      setState((prev) => prev ? { ...prev, conversations: [newConv, ...prev.conversations] } : prev);
      setActiveConversationId(newConv.id);
      setActiveTab('chat');

      // Optimistic user message injection
      const optimisticMsg = {
        id: `msg_opt_${Date.now()}`,
        sender: 'user' as const,
        content: prompt,
        timestamp: new Date().toISOString(),
      };
      
      setState((prev) => {
        if (!prev) return prev;
        const updatedConvs = prev.conversations.map((c) => 
          c.id === newConv.id ? { ...c, messages: [...c.messages, optimisticMsg] } : c
        );
        return { ...prev, conversations: updatedConvs };
      });

      // Send the initial message
      await handleSendMessage(newConv.id, prompt, attachedFileIds, agentId, modelId);
    } catch (err) {
      console.error('Failed to start chat from dashboard:', err);
    }
  };

  const handleSendMessage = async (
    convId: string,
    prompt: string,
    attachedFileIds: string[] = [],
    agentId: string,
    modelId: string
  ) => {
    try {
      // Optimitistic message if we don't have it (for normal ChatView sends)
      setState((prev) => {
        if (!prev) return prev;
        
        const conv = prev.conversations.find((c) => c.id === convId);
        // If the last message is already our optimistic one (from handleStartChatFromDashboard), skip
        if (conv && conv.messages.length > 0 && conv.messages[conv.messages.length - 1].content === prompt) {
          return prev;
        }

        const userMsg = {
          id: `msg_opt_${Date.now()}`,
          sender: 'user' as const,
          content: prompt,
          timestamp: new Date().toISOString(),
        };

        const updatedConvs = prev.conversations.map((c) => 
          c.id === convId ? { ...c, messages: [...c.messages, userMsg] } : c
        );
        return { ...prev, conversations: updatedConvs };
      });

      const res = await sendMessageApi(convId, {
        prompt,
        attachedFileIds,
        agentId,
        modelId,
      });

      setState((prev) => {
        if (!prev) return prev;
        const updatedConvs = prev.conversations.map((c) => (c.id === convId ? res.conversation : c));
        return { ...prev, conversations: updatedConvs };
      });
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const handleDeleteConversation = async (convId: string) => {
    await deleteConversationApi(convId);
    setState((prev) => {
      if (!prev) return prev;
      const remaining = prev.conversations.filter((c) => c.id !== convId);
      if (activeConversationId === convId) {
        setActiveConversationId(remaining[0]?.id || null);
      }
      return { ...prev, conversations: remaining };
    });
  };

  const handleUpdateConversationTitle = async (convId: string, newTitle: string) => {
    const updated = await updateConversationApi(convId, { title: newTitle });
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        conversations: prev.conversations.map((c) => (c.id === convId ? updated : c)),
      };
    });
  };

  // Provider Key Handlers
  const handleSetProviderKey = async (providerId: ProviderId, key: string) => {
    const res = await setProviderKeyApi(providerId, key);
    setState((prev) => (prev ? { ...prev, providers: res.providers, providerKeys: res.providerKeys } : prev));
  };

  const handleDisconnectProvider = async (providerId: ProviderId) => {
    const res = await disconnectProviderApi(providerId);
    setState((prev) => (prev ? { ...prev, providers: res.providers, providerKeys: res.providerKeys } : prev));
  };

  // Agent Handlers
  const handleCreateAgent = async (agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAg = await createAgentApi(agent);
    setState((prev) => (prev ? { ...prev, agents: [newAg, ...prev.agents] } : prev));
  };

  const handleUpdateAgent = async (id: string, updates: Partial<Agent>) => {
    const updated = await updateAgentApi(id, updates);
    setState((prev) =>
      prev ? { ...prev, agents: prev.agents.map((a) => (a.id === id ? updated : a)) } : prev
    );
  };

  const handleDeleteAgent = async (id: string) => {
    await deleteAgentApi(id);
    setState((prev) => (prev ? { ...prev, agents: prev.agents.filter((a) => a.id !== id) } : prev));
  };

  // Project Handlers
  const handleCreateProject = async (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProj = await createProjectApi(project);
    setState((prev) => (prev ? { ...prev, projects: [newProj, ...prev.projects] } : prev));
  };

  const handleUpdateProject = async (id: string, updates: Partial<Project>) => {
    const updated = await updateProjectApi(id, updates);
    setState((prev) =>
      prev ? { ...prev, projects: prev.projects.map((p) => (p.id === id ? updated : p)) } : prev
    );
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProjectApi(id);
    setState((prev) => (prev ? { ...prev, projects: prev.projects.filter((p) => p.id !== id) } : prev));
  };

  // File Handlers
  const handleUploadFile = async (fileData: any) => {
    const newFile = await uploadFileApi(fileData);
    setState((prev) => (prev ? { ...prev, files: [newFile, ...prev.files] } : prev));
  };

  const handleDeleteFile = async (id: string) => {
    await deleteFileApi(id);
    setState((prev) => (prev ? { ...prev, files: prev.files.filter((f) => f.id !== id) } : prev));
  };

  // Task Handlers
  const handleCreateTask = async (task: any) => {
    const newTask = await createTaskApi(task);
    setState((prev) => (prev ? { ...prev, tasks: [newTask, ...prev.tasks] } : prev));
  };

  const handleExecuteTask = async (taskId: string) => {
    const updated = await executeTaskApi(taskId);
    setState((prev) =>
      prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === taskId ? updated : t)) } : prev
    );
  };

  const handleDeleteTask = async (taskId: string) => {
    await deleteTaskApi(taskId);
    setState((prev) => (prev ? { ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) } : prev));
  };

  // Quick launchers
  const handleLaunchAgentChat = async (agentId: string) => {
    const agent = state.agents.find((a) => a.id === agentId);
    const newConv = await createConversationApi({
      title: `Chat with ${agent?.name || 'Agent'}`,
      agentId,
      modelId: agent?.defaultModel || 'gemini-3.6-flash',
    });

    setState((prev) => (prev ? { ...prev, conversations: [newConv, ...prev.conversations] } : prev));
    setActiveConversationId(newConv.id);
    setActiveTab('chat');
  };

  const handleOpenProjectChat = async (projectId: string) => {
    const project = state.projects.find((p) => p.id === projectId);
    const newConv = await createConversationApi({
      title: `${project?.name || 'Project'} Chat`,
      projectId,
      agentId: 'agent_general',
      modelId: 'gemini-3.6-flash',
    });

    setState((prev) => (prev ? { ...prev, conversations: [newConv, ...prev.conversations] } : prev));
    setActiveConversationId(newConv.id);
    setActiveTab('chat');
  };

  // Get available models flat list
  const availableModels = state.providers.flatMap((p) => p.models);

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={state.user}
        conversations={state.conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={setActiveConversationId}
        onNewChat={handleNewChat}
        onSignOut={() => supabase?.auth.signOut()}
      />

      {/* Main View Area */}
      <main className="flex-1 h-screen overflow-y-auto bg-zinc-950 custom-scrollbar flex flex-col justify-between">
        <div className="flex-1">
          {(activeTab === 'dashboard' || (activeTab === 'chat' && !activeConversationId)) && (
            <DashboardView
              user={state.user}
              providers={state.providers}
              agents={state.agents}
              projects={state.projects}
              tasks={state.tasks}
              files={state.files}
              models={availableModels}
              onStartChat={handleStartChatFromDashboard}
              onNavigateTab={setActiveTab}
              onOpenProject={(pId) => {
                setActiveTab('projects');
              }}
              onExecuteTask={handleExecuteTask}
            />
          )}

          {activeTab === 'chat' && activeConversationId && (
            <ChatView
              conversation={activeConversation}
              agents={state.agents}
              models={availableModels}
              projects={state.projects}
              files={state.files}
              onUploadFile={handleUploadFile}
              onSendMessage={handleSendMessage}
              onNewChat={handleNewChat}
              onDeleteConversation={handleDeleteConversation}
              onUpdateConversationTitle={handleUpdateConversationTitle}
            />
          )}

          {activeTab === 'agents' && (
            <AgentsView
              agents={state.agents}
              models={availableModels}
              onCreateAgent={handleCreateAgent}
              onUpdateAgent={handleUpdateAgent}
              onDeleteAgent={handleDeleteAgent}
              onLaunchAgentChat={handleLaunchAgentChat}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              projects={state.projects}
              files={state.files}
              conversations={state.conversations}
              tasks={state.tasks}
              onCreateProject={handleCreateProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onOpenProjectChat={handleOpenProjectChat}
              onOpenProjectTask={() => setActiveTab('tasks')}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={state.tasks}
              agents={state.agents}
              projects={state.projects}
              files={state.files}
              models={availableModels}
              onCreateTask={handleCreateTask}
              onExecuteTask={handleExecuteTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === 'files' && (
            <FilesView
              files={state.files}
              projects={state.projects}
              onUploadFile={handleUploadFile}
              onDeleteFile={handleDeleteFile}
            />
          )}

          {activeTab === 'providers' && (
            <ProvidersView
              providers={state.providers}
              providerKeys={state.providerKeys}
              onSetProviderKey={handleSetProviderKey}
              onDisconnectProvider={handleDisconnectProvider}
            />
          )}

          {activeTab === 'settings' && <SettingsView user={state.user} />}

          {activeTab === 'admin' && (
            <AdminView
              user={state.user}
              providers={state.providers}
              agents={state.agents}
              projects={state.projects}
              tasks={state.tasks}
            />
          )}
        </div>

        {/* Global Footer */}
        <footer className="py-4 px-6 border-t border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md text-center text-xs text-zinc-400 shrink-0">
          <p className="flex items-center justify-center gap-1.5 flex-wrap">
            <span>&copy; 2026 AI Workspace. All rights reserved.</span>
            <span className="hidden sm:inline text-zinc-600">•</span>
            <span>
              Made by{' '}
              <a
                href="https://fidelissibe.fidetv.online/#"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:text-indigo-300 underline font-medium transition-colors"
              >
                Fidetvmedia Studio
              </a>
            </span>
          </p>
        </footer>
      </main>
    </div>
  );
}
