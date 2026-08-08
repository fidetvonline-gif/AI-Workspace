import React, { useState } from 'react';
import {
  Send,
  Paperclip,
  Bot,
  Zap,
  CheckCircle2,
  Clock,
  ArrowRight,
  FolderKanban,
  FileText,
  Key,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Agent, AIProvider, Project, TaskItem, KnowledgeFile, AIModel } from '../types';

interface DashboardViewProps {
  user: { name: string };
  providers: AIProvider[];
  agents: Agent[];
  projects: Project[];
  tasks: TaskItem[];
  files: KnowledgeFile[];
  models: AIModel[];
  onStartChat: (prompt: string, agentId: string, modelId: string, attachedFileIds?: string[]) => void;
  onNavigateTab: (tab: any) => void;
  onOpenProject: (projId: string) => void;
  onExecuteTask: (taskId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  providers,
  agents,
  projects,
  tasks,
  files,
  models,
  onStartChat,
  onNavigateTab,
  onOpenProject,
  onExecuteTask,
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState(agents[0]?.id || 'agent_general');
  const [selectedModelId, setSelectedModelId] = useState('gemini-3.6-flash');
  const [attachedFileIds, setAttachedFileIds] = useState<string[]>([]);
  const [showFilePicker, setShowFilePicker] = useState(false);

  const handleSubmitPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    onStartChat(promptInput, selectedAgentId, selectedModelId, attachedFileIds);
    setPromptInput('');
  };

  const handleQuickAgentClick = (agentId: string) => {
    const ag = agents.find((a) => a.id === agentId);
    if (ag) {
      setSelectedAgentId(ag.id);
      setSelectedModelId(ag.defaultModel || 'gemini-3.6-flash');
    }
  };

  const toggleFileAttachment = (fileId: string) => {
    setAttachedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const recentTasks = tasks.slice(0, 4);
  const recentProjects = projects.slice(0, 4);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Hero Ask Box / Banner (Bento Card Glow) */}
      <div className="bento-card-glow p-6 md:p-8 text-white relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Operating Workspace MVP</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-100">
            Welcome back, <span className="text-indigo-400">{user.name}</span>
          </h1>
          <p className="text-zinc-400 text-xs md:text-sm mt-2 leading-relaxed max-w-2xl">
            What task would you like your multi-model AI agents to execute today? Select a specialized agent, attach relevant documents, and let the model reason over your request.
          </p>

          {/* Central Ask Box */}
          <form onSubmit={handleSubmitPrompt} className="mt-6 bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 shadow-2xl backdrop-blur-md">
            <textarea
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ask your AI agent anything (e.g. 'Create a research proposal for my project based on uploaded PDF...')"
              className="w-full bg-transparent text-zinc-100 text-sm placeholder:text-zinc-500 focus:outline-none resize-none min-h-[70px] p-2"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitPrompt(e);
                }
              }}
            />

            {/* Attached files badge preview */}
            {attachedFileIds.length > 0 && (
              <div className="flex flex-wrap gap-2 px-2 pb-2">
                {attachedFileIds.map((fid) => {
                  const file = files.find((f) => f.id === fid);
                  return (
                    <span key={fid} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 text-xs">
                      <FileText className="w-3 h-3" />
                      <span className="truncate max-w-[150px]">{file?.name}</span>
                      <button type="button" onClick={() => toggleFileAttachment(fid)} className="text-zinc-400 hover:text-white ml-1">×</button>
                    </span>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-zinc-800/80 px-2">
              <div className="flex flex-wrap items-center gap-2">
                {/* Agent Selector */}
                <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300">
                  <Bot className="w-3.5 h-3.5 text-indigo-400" />
                  <select
                    value={selectedAgentId}
                    onChange={(e) => handleQuickAgentClick(e.target.value)}
                    className="bg-transparent text-zinc-200 focus:outline-none cursor-pointer"
                  >
                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.id} className="bg-zinc-900 text-zinc-200">
                        {agent.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Model Selector */}
                <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <select
                    value={selectedModelId}
                    onChange={(e) => setSelectedModelId(e.target.value)}
                    className="bg-transparent text-zinc-200 focus:outline-none cursor-pointer"
                  >
                    {models.map((m) => (
                      <option key={m.id} value={m.id} className="bg-zinc-900 text-zinc-200">
                        {m.name} ({m.provider})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Attach File trigger */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowFilePicker(!showFilePicker)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-xs text-zinc-300 transition-colors"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Attach ({attachedFileIds.length})</span>
                  </button>

                  {showFilePicker && (
                    <div className="absolute left-0 bottom-11 w-72 bg-zinc-900 border border-zinc-700 rounded-xl p-3 shadow-2xl z-30 space-y-2">
                      <div className="text-xs font-semibold text-zinc-300 border-b border-zinc-800 pb-1.5 flex justify-between">
                        <span>Select File Context</span>
                        <button type="button" onClick={() => setShowFilePicker(false)} className="text-zinc-500 hover:text-zinc-300">✕</button>
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-1 custom-scrollbar">
                        {files.map((file) => {
                          const isAttached = attachedFileIds.includes(file.id);
                          return (
                            <div
                              key={file.id}
                              onClick={() => toggleFileAttachment(file.id)}
                              className={`p-2 rounded-lg text-xs cursor-pointer flex items-center justify-between border transition-colors ${
                                isAttached ? 'bg-indigo-950/80 border-indigo-600 text-indigo-200' : 'bg-zinc-800/40 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                              }`}
                            >
                              <div className="truncate flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                                <span className="truncate">{file.name}</span>
                              </div>
                              {isAttached && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={!promptInput.trim()}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-md shadow-indigo-950/50 border border-indigo-500/30"
              >
                <span>Send to Agent</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* AI Provider Status Bar (Bento Grid) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <Key className="w-3.5 h-3.5 text-indigo-400" />
            <span>Connected AI Provider Engines</span>
          </h2>
          <button
            onClick={() => onNavigateTab('providers')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>Manage Provider Keys</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {providers.map((prov) => (
            <div
              key={prov.id}
              onClick={() => onNavigateTab('providers')}
              className="bento-card p-3.5 hover:border-indigo-500/50 cursor-pointer flex items-center justify-between group"
            >
              <div>
                <div className="text-xs font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors">{prov.name}</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">{prov.models.length} models ready</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${prov.hasKey ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-zinc-600'}`} />
                <span className={`text-[10px] font-medium ${prov.hasKey ? 'text-emerald-400' : 'text-zinc-500'}`}>
                  {prov.hasKey ? 'Connected' : 'Offline'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Specialized Agents Grid (Bento Grid) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>Specialized Agents Workspace</span>
          </h2>
          <button
            onClick={() => onNavigateTab('agents')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>View All Agents ({agents.length})</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              onClick={() => {
                setSelectedAgentId(agent.id);
                setSelectedModelId(agent.defaultModel || 'gemini-3.6-flash');
                onNavigateTab('chat');
              }}
              className="bento-card p-4.5 cursor-pointer group flex flex-col justify-between hover:border-indigo-500/60"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-medium text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-900/50">
                    {agent.category}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">{agent.defaultModel}</span>
                </div>
                <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors">
                  {agent.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                  {agent.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500">
                <span>Tools: {Object.values(agent.tools).filter(Boolean).length} enabled</span>
                <span className="text-indigo-400 font-medium group-hover:translate-x-1 transition-transform">
                  Launch →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Bento Grid Layout: Recent Tasks & Active Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks Bento Card */}
        <div className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Recent Tasks & Execution</span>
            </h2>
            <button
              onClick={() => onNavigateTab('tasks')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              View All Tasks
            </button>
          </div>

          <div className="space-y-3">
            {recentTasks.map((task) => (
              <div
                key={task.id}
                className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200 truncate max-w-[240px]">
                    {task.title}
                  </span>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${
                      task.status === 'completed'
                        ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/80'
                        : task.status === 'running'
                        ? 'bg-amber-950/80 text-amber-400 border border-amber-800/80 animate-pulse'
                        : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-500"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                  <span>Agent: {agents.find((a) => a.id === task.agentId)?.name || 'General'}</span>
                  {task.status !== 'completed' && (
                    <button
                      onClick={() => onExecuteTask(task.id)}
                      className="text-indigo-400 font-semibold hover:underline"
                    >
                      Run Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Projects Bento Card */}
        <div className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-purple-400" />
              <span>Project Workspaces</span>
            </h2>
            <button
              onClick={() => onNavigateTab('projects')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Project</span>
            </button>
          </div>

          <div className="space-y-3">
            {recentProjects.map((proj) => (
              <div
                key={proj.id}
                onClick={() => onOpenProject(proj.id)}
                className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 hover:border-indigo-500/50 transition-all cursor-pointer flex items-start justify-between group"
              >
                <div className="space-y-1 min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: proj.color }} />
                    <span className="text-xs font-semibold text-zinc-200 group-hover:text-indigo-300 transition-colors truncate">
                      {proj.name}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-1">{proj.description}</p>
                </div>

                <div className="text-[10px] text-zinc-400 font-mono shrink-0 bg-zinc-800/80 px-2 py-1 rounded-lg">
                  {proj.fileIds.length} files
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
