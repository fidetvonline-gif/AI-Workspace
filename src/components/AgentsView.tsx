import React, { useState, useEffect } from 'react';
import {
  Bot,
  Plus,
  Trash2,
  Edit2,
  Code2,
  BookOpen,
  PenTool,
  BarChart3,
  Sliders,
  CheckCircle2,
  Globe,
  FileText,
  Terminal,
  Calculator,
  X,
  Zap,
} from 'lucide-react';
import { Agent, AIModel, ProviderId } from '../types';

interface AgentsViewProps {
  agents: Agent[];
  models: AIModel[];
  onCreateAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateAgent: (id: string, updates: Partial<Agent>) => Promise<void>;
  onDeleteAgent: (id: string) => Promise<void>;
  onLaunchAgentChat: (agentId: string) => void;
}

export const AgentsView: React.FC<AgentsViewProps> = ({
  agents,
  models,
  onCreateAgent,
  onUpdateAgent,
  onDeleteAgent,
  onLaunchAgentChat,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemInstruction, setSystemInstruction] = useState('');
  const [defaultModel, setDefaultModel] = useState('gemini-3.6-flash');
  const [temperature, setTemperature] = useState(0.7);
  const [category, setCategory] = useState('Custom');
  const [tools, setTools] = useState({
    fileReading: true,
    webSearch: true,
    codeExecution: false,
    dataAnalysis: false,
    documentGeneration: true,
  });

  const categories = ['All', 'Engineering', 'Research', 'Content', 'Analytics', 'General', 'Custom'];

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    if (!editingAgent || !isModalOpen) return;

    const hasChanges = 
      name !== editingAgent.name ||
      description !== editingAgent.description ||
      systemInstruction !== editingAgent.systemInstruction ||
      defaultModel !== editingAgent.defaultModel ||
      temperature !== editingAgent.temperature ||
      category !== editingAgent.category ||
      JSON.stringify(tools) !== JSON.stringify(editingAgent.tools);

    if (!hasChanges) {
      setSaveStatus('idle');
      return;
    }

    setSaveStatus('saving');
    const timer = setTimeout(async () => {
      const matchedModel = models.find((m) => m.id === defaultModel);
      const provider = matchedModel?.provider || 'google';

      await onUpdateAgent(editingAgent.id, {
        name,
        description,
        systemInstruction,
        defaultModel,
        provider,
        temperature,
        category,
        tools,
      });
      setSaveStatus('saved');
    }, 1000);

    return () => clearTimeout(timer);
  }, [name, description, systemInstruction, defaultModel, temperature, category, tools, editingAgent, isModalOpen, onUpdateAgent, models]);

  const filteredAgents =
    selectedCategory === 'All'
      ? agents
      : agents.filter((a) => a.category.toLowerCase() === selectedCategory.toLowerCase());

  const handleOpenCreateModal = () => {
    setEditingAgent(null);
    setName('');
    setDescription('');
    setSystemInstruction('You are an expert AI agent designed to...');
    setDefaultModel('gemini-3.6-flash');
    setTemperature(0.7);
    setCategory('Custom');
    setTools({
      fileReading: true,
      webSearch: true,
      codeExecution: false,
      dataAnalysis: false,
      documentGeneration: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (agent: Agent) => {
    setEditingAgent(agent);
    setName(agent.name);
    setDescription(agent.description);
    setSystemInstruction(agent.systemInstruction);
    setDefaultModel(agent.defaultModel);
    setTemperature(agent.temperature);
    setCategory(agent.category);
    setTools({ ...agent.tools });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !systemInstruction.trim()) return;

    const matchedModel = models.find((m) => m.id === defaultModel);
    const provider: ProviderId = matchedModel?.provider || 'google';

    if (editingAgent) {
      await onUpdateAgent(editingAgent.id, {
        name,
        description,
        systemInstruction,
        defaultModel,
        provider,
        temperature,
        category,
        tools,
      });
    } else {
      await onCreateAgent({
        name,
        description,
        systemInstruction,
        defaultModel,
        provider,
        temperature,
        category,
        tools,
        icon: 'Bot',
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
            <Bot className="w-7 h-7 text-indigo-400" />
            <span>AI Agents Workspace</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Create and configure domain-specialized AI agents with custom system instructions and tool permissions.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-950/50 border border-indigo-500/30"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Agent</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Agents Directory Grid (Bento Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAgents.map((agent) => (
          <div
            key={agent.id}
            className="bento-card p-5 flex flex-col justify-between group relative transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-indigo-400 bg-indigo-950/80 border border-indigo-800/60 px-2.5 py-0.5 rounded-md">
                  {agent.category}
                </span>
                <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100">
                  <button
                    onClick={() => handleOpenEditModal(agent)}
                    className="p-1.5 text-zinc-400 hover:text-indigo-400 rounded-lg hover:bg-zinc-800 transition-colors"
                    title="Edit agent instructions"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {!agent.isPreset && (
                    <button
                      onClick={() => onDeleteAgent(agent.id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-lg hover:bg-zinc-800 transition-colors"
                      title="Delete agent"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-zinc-100 group-hover:text-indigo-300 transition-colors">
                  {agent.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                  {agent.description}
                </p>
              </div>

              {/* Tools Badges */}
              <div className="pt-2">
                <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Tool Permissions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {agent.tools.fileReading && (
                    <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-lg border border-zinc-800 flex items-center gap-1">
                      <FileText className="w-3 h-3 text-indigo-400" /> Files
                    </span>
                  )}
                  {agent.tools.webSearch && (
                    <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-lg border border-zinc-800 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-sky-400" /> Web Search
                    </span>
                  )}
                  {agent.tools.codeExecution && (
                    <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-lg border border-zinc-800 flex items-center gap-1">
                      <Terminal className="w-3 h-3 text-emerald-400" /> Code
                    </span>
                  )}
                  {agent.tools.dataAnalysis && (
                    <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-lg border border-zinc-800 flex items-center gap-1">
                      <BarChart3 className="w-3 h-3 text-amber-400" /> Analytics
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
              <div className="text-[11px] text-zinc-500 font-mono flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400" />
                <span>{agent.defaultModel}</span>
              </div>
              <button
                onClick={() => onLaunchAgentChat(agent.id)}
                className="px-3 py-1.5 bg-indigo-600/90 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors border border-indigo-500/30"
              >
                Launch Chat
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Agent Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bento-card-glow p-6 w-full max-w-2xl shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Bot className="w-5 h-5 text-indigo-400" />
                <span>{editingAgent ? 'Edit Agent Configuration' : 'Create New AI Agent'}</span>
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Agent Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Legal Research Agent"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short summary of agent responsibilities..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">System Instructions (Prompt)</label>
                <textarea
                  required
                  rows={5}
                  value={systemInstruction}
                  onChange={(e) => setSystemInstruction(e.target.value)}
                  placeholder="Define exact persona, guidelines, and constraints..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 font-mono resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Default Model</label>
                  <select
                    value={defaultModel}
                    onChange={(e) => setDefaultModel(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  >
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.provider})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Research">Research</option>
                    <option value="Content">Content</option>
                    <option value="Analytics">Analytics</option>
                    <option value="General">General</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-zinc-300 font-semibold">Temperature: {temperature}</label>
                  <span className="text-zinc-500 text-[10px]">(0 = deterministic, 1 = creative)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-2">Agent Tool Permissions</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tools.fileReading}
                      onChange={(e) => setTools({ ...tools, fileReading: e.target.checked })}
                      className="accent-indigo-500"
                    />
                    <span>File Reading</span>
                  </label>
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tools.webSearch}
                      onChange={(e) => setTools({ ...tools, webSearch: e.target.checked })}
                      className="accent-indigo-500"
                    />
                    <span>Web Search</span>
                  </label>
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tools.codeExecution}
                      onChange={(e) => setTools({ ...tools, codeExecution: e.target.checked })}
                      className="accent-indigo-500"
                    />
                    <span>Code Execution</span>
                  </label>
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tools.dataAnalysis}
                      onChange={(e) => setTools({ ...tools, dataAnalysis: e.target.checked })}
                      className="accent-indigo-500"
                    />
                    <span>Data Analysis</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-3">
                <div className="text-zinc-400">
                  {editingAgent && (
                    <span className="flex items-center gap-2">
                      {saveStatus === 'saving' && <span className="animate-pulse">Saving...</span>}
                      {saveStatus === 'saved' && <span className="text-green-400">Saved</span>}
                    </span>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-medium hover:bg-zinc-700"
                  >
                    {editingAgent ? 'Close' : 'Cancel'}
                  </button>
                  {!editingAgent && (
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium shadow-md border border-indigo-500/30"
                    >
                      Create Agent
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
