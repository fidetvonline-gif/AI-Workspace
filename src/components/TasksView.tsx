import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Play,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  FileText,
  Copy,
  Download,
  Trash2,
  Terminal,
  Bot,
} from 'lucide-react';
import { TaskItem, Agent, Project, KnowledgeFile, AIModel } from '../types';

interface TasksViewProps {
  tasks: TaskItem[];
  agents: Agent[];
  projects: Project[];
  files: KnowledgeFile[];
  models: AIModel[];
  onCreateTask: (task: {
    title: string;
    description: string;
    agentId: string;
    projectId?: string;
    modelId: string;
    fileIds?: string[];
  }) => Promise<void>;
  onExecuteTask: (taskId: string) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  agents,
  projects,
  files,
  models,
  onCreateTask,
  onExecuteTask,
  onDeleteTask,
}) => {
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(tasks[0] || null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [agentId, setAgentId] = useState(agents[0]?.id || 'agent_general');
  const [projectId, setProjectId] = useState<string>('');
  const [modelId, setModelId] = useState('gemini-3.6-flash');
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await onCreateTask({
      title,
      description,
      agentId,
      projectId: projectId || undefined,
      modelId,
      fileIds: selectedFileIds,
    });

    setIsCreateModalOpen(false);
    setTitle('');
    setDescription('');
    setSelectedFileIds([]);
  };

  const handleRunTask = async (taskId: string) => {
    setIsExecuting(true);
    try {
      await onExecuteTask(taskId);
      // Refresh current task view
      const updated = tasks.find((t) => t.id === taskId);
      if (updated) setSelectedTask(updated);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopyOutput = (output: string) => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadOutput = (output: string, filename: string) => {
    const blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleFileSelect = (fid: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(fid) ? prev.filter((id) => id !== fid) : [...prev, fid]
    );
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2.5">
            <CheckSquare className="w-7 h-7 text-emerald-400" />
            <span>Agent Tasks & Workflow Execution</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Delegate autonomous tasks to specialized AI agents. Track step-by-step reasoning, execution logs, and output deliverables.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-950/50 border border-indigo-500/30"
        >
          <Plus className="w-4 h-4" />
          <span>New Agent Task</span>
        </button>
      </div>

      {/* Main Task Layout: Task List + Task Detail Execution Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task List Left Sidebar */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider px-1">
            Task Queue ({tasks.length})
          </div>

          <div className="space-y-2.5">
            {tasks.map((task) => {
              const isSelected = selectedTask?.id === task.id;
              const agent = agents.find((a) => a.id === task.agentId);

              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                    isSelected
                      ? 'bg-zinc-900 border-indigo-500 shadow-md ring-1 ring-indigo-500/30'
                      : 'bento-card hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200 truncate max-w-[180px]">
                      {task.title}
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${
                        task.status === 'completed'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : task.status === 'running'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800 animate-pulse'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-1">{task.description}</p>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-800/80">
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Bot className="w-3 h-3 text-indigo-400" />
                      <span>{agent?.name || 'Agent'}</span>
                    </span>
                    <span className="font-mono">{task.progress}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Task Detail / Execution Viewer Right Column */}
        <div className="lg:col-span-2 bento-card p-6 shadow-xl space-y-6">
          {selectedTask ? (
            <div className="space-y-6">
              {/* Task Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg uppercase ${
                        selectedTask.status === 'completed'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {selectedTask.status}
                    </span>
                    <h2 className="text-lg font-bold text-zinc-100">{selectedTask.title}</h2>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{selectedTask.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRunTask(selectedTask.id)}
                    disabled={isExecuting}
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-xs rounded-xl flex items-center gap-2 shadow-md border border-indigo-500/30 disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isExecuting ? 'Executing...' : 'Run Agent Task'}</span>
                  </button>
                  <button
                    onClick={() => onDeleteTask(selectedTask.id)}
                    className="p-2 bg-zinc-800 hover:bg-rose-950 text-zinc-400 hover:text-rose-400 rounded-xl transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-zinc-300">
                  <span>Execution Progress</span>
                  <span>{selectedTask.progress}%</span>
                </div>
                <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="bg-indigo-500 h-full transition-all duration-500"
                    style={{ width: `${selectedTask.progress}%` }}
                  />
                </div>
              </div>

              {/* Execution Plan Steps */}
              <div className="space-y-2 bg-zinc-950 p-4 rounded-xl border border-zinc-800/80">
                <h3 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                  Agent Execution Workflow Plan
                </h3>
                <div className="space-y-1.5 pt-1">
                  {selectedTask.plan.map((step, idx) => {
                    const isCompleted = selectedTask.status === 'completed' || (selectedTask.currentStepIndex || 0) > idx;
                    return (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-zinc-300">
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-zinc-500 shrink-0" />
                        )}
                        <span className={isCompleted ? 'line-through text-zinc-500' : 'text-zinc-200'}>
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Execution Stream Logs */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <span>Agent Execution Logs</span>
                </h3>
                <div className="bg-zinc-950 font-mono text-[11px] p-3 rounded-xl border border-zinc-800/80 space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
                  {selectedTask.logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-2">
                      <span className="text-zinc-600 font-sans">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                      <span
                        className={
                          log.level === 'success'
                            ? 'text-emerald-400 font-semibold'
                            : log.level === 'tool'
                            ? 'text-indigo-300'
                            : 'text-zinc-300'
                        }
                      >
                        [{log.level.toUpperCase()}] {log.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Task Deliverable / Output Document */}
              {selectedTask.output && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
                    <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <span>Generated Task Output Deliverable</span>
                    </h3>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyOutput(selectedTask.output!)}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copied ? 'Copied!' : 'Copy'}</span>
                      </button>
                      <button
                        onClick={() => handleDownloadOutput(selectedTask.output!, selectedTask.title.replace(/\s+/g, '_'))}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg flex items-center gap-1.5 transition-colors shadow-sm border border-indigo-500/30"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Markdown</span>
                      </button>
                    </div>
                  </div>

                  <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800/80 text-zinc-200 text-xs leading-relaxed font-sans whitespace-pre-wrap max-h-96 overflow-y-auto custom-scrollbar">
                    {selectedTask.output}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500 text-center space-y-2">
              <CheckSquare className="w-10 h-10 text-zinc-700" />
              <p className="text-xs">Select a task from the queue to view execution progress or output deliverables.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Task Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bento-card-glow p-6 w-full max-w-xl shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-emerald-400" />
                <span>Create New Agent Task</span>
              </h2>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-zinc-400 hover:text-zinc-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Generate Literature Review & Gap Analysis"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Task Description / Instructions</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the objective, desired deliverable format, and scope..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Assign Agent</label>
                  <select
                    value={agentId}
                    onChange={(e) => setAgentId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">AI Model Engine</label>
                  <select
                    value={modelId}
                    onChange={(e) => setModelId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                  >
                    {models.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Attach Workspace Project (Optional)</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- No Project --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      📁 {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Attach Knowledge Files</label>
                <div className="max-h-32 overflow-y-auto space-y-1 bg-zinc-950 p-2 border border-zinc-800 rounded-xl custom-scrollbar">
                  {files.map((f) => {
                    const isSel = selectedFileIds.includes(f.id);
                    return (
                      <div
                        key={f.id}
                        onClick={() => toggleFileSelect(f.id)}
                        className={`p-2 rounded-lg text-xs cursor-pointer flex items-center justify-between ${
                          isSel ? 'bg-indigo-950 text-indigo-200 font-medium' : 'text-zinc-400 hover:bg-zinc-900'
                        }`}
                      >
                        <span className="truncate">{f.name}</span>
                        {isSel && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-medium hover:bg-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium shadow-md border border-indigo-500/30"
                >
                  Create & Queue Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
